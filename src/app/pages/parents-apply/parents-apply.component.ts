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
import { LoadingService } from '../../providers/services/loading.service';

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
        // 只有 CaseAcceptStatus 為 '2' 或 '3' 的項目才可以被選取
        if (item.STATUS_DESC === '待簽署通知函' || item.STATUS_DESC === '同意收案') {
          item.selected = checked;
        }
      } else {
        item.selected = checked;
      }
    });
  }

  toggleSelect(i: number, ev: any) {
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
    private loadingService: LoadingService,
    private formBuilder: FormBuilder,
    private esxportToExcelService: ExportToExcelService,
  ) { }

  start = false;

  //頁數切換功能
  pageSize = 10;  // 每頁顯示筆數
  currentPage = 1;  // 目前頁碼

  get totalPages() {
    return this.data.length > 0 ? Math.ceil(this.data.length / this.pageSize) : 1;
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  goToFirstPage() {
    this.currentPage = 1;  // 設定回到第1頁
  }

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }

  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();
      this.match_hosp_code_list = [{
        OrganCode: this.user_obj['userHospcode'],
        OrganName: this.user_obj['userHospsName'],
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
    const user = this.authService.get_usr_obj();

    // 若院所登入，則鎖定查詢條件
    this.Form.controls['match_hosp_city_area_a'].disable();
    this.Form.controls['match_hosp_city_area_b'].disable();
    this.Form.controls['match_hosp_code'].disable();

    this.Form.controls['match_hosp_city_area_a'].setValue(user['userCitycode']);
    this.Form.controls['match_hosp_city_area_b'].setValue(user['userAreacode']);
    this.Form.controls['match_hosp_code'].setValue(user['userHospcode']);
  }

  form_change() {
    this.Form.get('city_area_a').valueChanges.subscribe((option: any) => {
      this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.Form.controls['city_area_b'].setValue(null);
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
    city_area_a: [null],
    city_area_b: [null],
    match_hosp_city_area_a: [null],
    match_hosp_city_area_b: [null],
    match_hosp_code: [null],
    child_born_sdate: [''],
    child_born_edate: [''],
    application_sdate: [''],
    application_edate: [''],
    parents_idno: ['', [TaiwanIDValidators.validateTaiwanID()]],
    ccase_status: [[]],
    caseno: [''],
    reserve_status: [[]],
    parity: [null],
    parity_num: [''],
    useraccount: [''],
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
    form_values['useraccount'] = this.user_obj['useraccount'];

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
      areaCode: this.Form.controls['match_hosp_city_area_b'].value,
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

  nav(item: any) {
    const ContacCaseNO = item.ContacCaseNO;
    const CaseVerifyCode = item.CaseVerifyCode;
    const caseAcceptListId = item.CaseAcceptListId;
    const obj = {
      ContacCaseNO: ContacCaseNO,
      CaseVerifyCode: CaseVerifyCode,
      caseAcceptListId: caseAcceptListId
    }
    this.router.navigate(['/parentsapplycontent/' + ContacCaseNO], { state: obj });
  }

  FromClear() {
    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      city_area_a: null,
      city_area_b: null,
      child_born_sdate: '',
      child_born_edate: '',
      application_sdate: '',
      application_edate: '',
      parents_idno: '',
      caseno: '',
      parity: null,
      parity_num: '',
      ccase_status: [],
      reserve_status: [],
    });

    // 清空搜尋結果
    this.data = [];
  }

  formatToTWDate(dateStr: string): string {
    const date = new Date(dateStr);
    const year = date.getFullYear() - 1911; // 轉換成民國年
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // 月份補0
    const day = date.getDate().toString().padStart(2, '0'); // 日期補0

    return `${year}/${month}/${day}`;
  }
}
