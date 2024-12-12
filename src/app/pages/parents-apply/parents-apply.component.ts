import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
import { AuthService } from '../../pages/auth/auth.service';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { CityArea } from '../../../models/city-area.model';
import { TaiwanIDValidators } from '../../providers/validators/taiwan-id.validator';
import { ExportToExcelService } from '../../providers/services/json-to-excel.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';

interface TreeNode<T> {
  data: T;
  children?: TreeNode<T>[];
  expanded?: boolean;
}

interface FSEntry {
  name: string;
  size: string;
  kind: string;
  items?: number;
}

interface CaseItem {
  ContacCaseNO: string;
  ContactName: string;
  KidsBD: Date;
  KidsHopsName: string;
  CreateDT: Date;
  TransferHospsName: string;
  TransferHospsDT: Date;
  ContactStatusDesc: string;
  selected: boolean; // 新增的選擇屬性
}

@Component({
  selector: 'app-parents-apply',
  templateUrl: './parents-apply.component.html',
  styleUrls: ['./parents-apply.component.scss'],

})
export class ParentsApplyComponent implements OnInit {
  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];
  //data = []; 
  data: any = [];

  match_hosp_code_list: any = [];

  reserve_status_list = [];

  ccase_status_list = [];

  toggleSelectAll(event: any) {
    const checked = event.target.checked;

    this.data.forEach((item: any) => {
      if (checked) {
        // 只有 ContactStatus 為 '2' 的項目才可以被選取
        if (item.ContactStatus === '2') {
          item.selected = checked;
        }
      } else {
        item.selected = checked;
      }
    });
  }

  toggleSelect(i: number, ev: any) {
    // ev.preventdefault();
    if (ev.currentTarget.checked) {
      if (this.data[i].STATUS === '01') {
        this.data[i].selected = ev.currentTarget.checked;
      }
    } else {
      this.data[i].selected = ev.currentTarget.checked;
    }
  }

  // 下拉選項綁定的變數
  selectedCity = '0';
  selectedStatus = '0';
  selectedReason = '0';
  startDate: string = '';
  endDate: string = '';
  caseno: string = '';

  user_obj: any = {};

  constructor(
    private appInitializationService: AppInitializationService,
    private router: Router,
    private authService: AuthService,
    private commonApiService: CommonApiService,
    private commonService: CommonService,
    private parentApplyService: ParentApplyService,
    private formBuilder: FormBuilder,
    private esxportToExcelService: ExportToExcelService,
  ) { }

  start = false;

  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();
      this.match_hosp_code_list = [{
        OrganCode: this.user_obj['priorityHospcode'],
        OrganName: this.user_obj['TransferHospsName'],
      }]

      // 呼叫 getCityAreaA 獲取家長居住城市清單
      this.commonApiService.getCityArea().subscribe(
        (data) => {
          this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
          this.cityAreaB = data.filter((options: any) => options.areaType === 'B');

          this.match_hosp_city_area_b_list = this.cityAreaB;
          this.form_item_init();
          this.form_change()
        },
        (error) => {
          console.error('Error fetching cityarea:', error);
        }
      );

      // 獲取選項清單
      this.get_code_id('CONTACT_STATUS');
      this.get_code_id('CASE_ACCEPT_LIST_STATUS');
    });
  }


  form_item_init() {
    // 若院所登入，則鎖定查詢條件
    this.Form.controls['match_hosp_city_area_a'].disable();
    this.Form.controls['match_hosp_city_area_b'].disable();
    this.Form.controls['match_hosp_code'].disable();

    this.Form.controls['match_hosp_city_area_a'].setValue(this.user_obj['priorityCitycode']);
    this.Form.controls['match_hosp_city_area_b'].setValue(this.user_obj['priorityAreacode']);
    this.Form.controls['match_hosp_code'].setValue(this.user_obj['priorityHospcode']);
  }

  form_change() {
    this.Form.get('city_area_a').valueChanges.subscribe((option: any) => {
      this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.Form.controls['city_area_b'].setValue('');
    });
  }

  regex = {
    clinc_code: /^[0-9]{1,5}$/,
    nurse_code: /^[a-zA-Z0-9]{1,20}$/,
    nurse_name: /^[\u4e00-\u9fa5]{1,50}$/,
    nurse_name_eng: /^[a-zA-Z0-9 ]{1,100}$/,
    older_first_age: /^[0-9]{1,3}$/
  };

  Form: any = this.formBuilder.group({
    city_area_a: [''],
    city_area_b: [''],
    match_hosp_city_area_a: [''],
    match_hosp_city_area_b: [''],
    match_hosp_code: [''],
    child_born_sdate: [''],
    child_born_edate: [''],
    application_sdate: [''],
    application_edate: [''],
    parents_idno: ['', [TaiwanIDValidators.validateTaiwanID()]],
    ccase_status: [[]],
    caseno: [''],
    reserve_status: [[]],
    parity: [''],
    parity_num: [''],
  });

  city_area_b_list: any = [];
  match_hosp_city_area_b_list: any = [];


  get_code_id(code_id: string) {
    const data_import = {
      CODE_ID: code_id,
    };

    this.commonApiService.get_code_id(data_import).subscribe(
      (response: any) => {
        const list = response.map((option: any) => {
          return {
            'name': option.codeDtlDesc,
            'value': option.codeNo,
          }
        });
        if (code_id === 'CONTACT_STATUS') {
          this.reserve_status_list = list;
        } else if (code_id === 'CASE_ACCEPT_LIST_STATUS') {
          this.ccase_status_list = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  onSearch(): void {
    const form_values = this.Form.getRawValue();
    form_values['ProcessUnit'] = this.user_obj['ProcessUnit'];

    // 呼叫 API 進行查詢
    this.parentApplyService.search(form_values).subscribe(
      (response: any) => {
        this.data = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  search_match_hosp_code() {
    const data_import = {
      cityCode: this.Form.controls['match_hosp_city_area_a'].value,
      areaCode: this.Form.controls['match_hosp_city_area_b'].value
    };

    this.commonApiService.get_hosp_list(data_import).subscribe(
      (response: any) => {
        this.match_hosp_code_list = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }


  exportData() {
    const selectedData = this.data
      .filter((item: any) => item.selected)
      .map((item: any) => ({
        '案件編號': item.ContacCaseNO,
        '申請日期': this.commonService.getTodayDate('yyyy/mm/dd', item.CreateDT),
        '聯絡人姓名': item.ContactName,
        '母親身分證': item.MomIdno,
        '幼兒出生日期/ 預產日期': this.commonService.getTodayDate('yyyy/mm/dd', item.KidsBD),
        '媒合醫療院所': item.KidsHopsName,
        '預約狀態': item.ContactStatusDesc,
        '未能同意收案原因': item.STATUS_OTHER,
        '收案狀態': item.STATUS_DESC,
      }));

    if (selectedData.length <= 0) return;

    this.esxportToExcelService.exportToExcel(selectedData, this.commonService.getTodayDate('yyyy/mm/dd'));
  }

  nav(item: any) {
    const ContacCaseNO = item.ContacCaseNO;
    const CaseVerifyCode = item.CaseVerifyCode;
    const obj = {
      ContacCaseNO: ContacCaseNO,
      CaseVerifyCode: CaseVerifyCode
    }
    this.router.navigate(['/parentsapplycontent/' + ContacCaseNO], { state: obj });
  }
}
