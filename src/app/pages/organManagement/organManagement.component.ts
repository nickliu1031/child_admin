import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { CityArea } from '../../../models/city-area.model';
import { LoadingService } from '../../providers/services/loading.service';
import { finalize } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../auth/auth.service';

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
  selector: 'app-organManagement',
  templateUrl: './organManagement.component.html',
  styleUrls: ['./organManagement.component.scss'],

})
export class OrganManagementComponent implements OnInit {
  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];
 
  data = [];

  match_hosp_code_list = [];
  reserve_status_list = [];
  ccase_status_list = [];
  case_kind = [];

  user_obj: any = {};

  // 下拉選項綁定的變數
  selectedCity = '0';
  selectedStatus = '0';
  selectedReason = '0';
  startDate: string = '';
  endDate: string = '';
  caseno: string = '';
  contact_tel: string = '';
  contact_email: string = '';
  parents_idno: string = '';
  mom_id: string = '';
  child_id: string = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private commonApiService: CommonApiService,
    private commonService: CommonService,
    private parentApplyService: ParentApplyService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private authService: AuthService,
    private formBuilder: FormBuilder
  ) { }

  start = false;

  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();
      
      // 呼叫 getCityAreaA 獲取家長居住城市清單
      this.commonApiService.getCityArea().subscribe(
        (data) => {
          this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
          this.cityAreaB = data.filter((options: any) => options.areaType === 'B');

          //this.form_item_init();
          this.form_change()
        },
        (error) => {
          console.error('Error fetching cityarea:', error);
        }
      );
      this.get_code_id('CONTACT_STATUS');
      this.get_code_id('CASE_ACCEPT_LIST_STATUS');
      this.get_code_id('CASE_KIND');
    });
  }

  form_item_init() {
    const usr = this.authService.get_usr_obj();
    this.Form.controls['city_area_a'].setValue(usr.priorityCitycode);
    this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === usr.priorityCitycode);
  }

  form_change() {
    this.Form.get('city_area_a').valueChanges.subscribe((option: any) => {
      this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.Form.controls['city_area_b'].setValue('')
    });

    //#region 家長媒合幼兒專責 醫療院所名稱
    this.Form.get('match_hosp_city_area_a').valueChanges.subscribe((option: any) => {
      this.match_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.Form.controls['match_hosp_code'].setValue('')
    });
    this.Form.get('match_hosp_city_area_b').valueChanges.subscribe((option: any) => {
      this.Form.controls['match_hosp_code'].setValue('')
    });

    this.Form.get('match_hosp_city_area_a').valueChanges.subscribe((option: any) => {
      const match_hosp_city_area_a = this.Form.controls['match_hosp_city_area_a'].value;
      const match_hosp_city_area_b = this.Form.controls['match_hosp_city_area_b'].value;

      if (match_hosp_city_area_a && match_hosp_city_area_b) {
        this.search_match_hosp_code();
      }
    });

    this.Form.get('match_hosp_city_area_b').valueChanges.subscribe((option: any) => {
      const match_hosp_city_area_a = this.Form.controls['match_hosp_city_area_a'].value;
      const match_hosp_city_area_b = this.Form.controls['match_hosp_city_area_b'].value;

      if (match_hosp_city_area_a && match_hosp_city_area_b) {
        this.search_match_hosp_code();
      }
    });
    //#endregion
  }

  regex = {
    clinc_code: /^[0-9]{1,5}$/,
    nurse_code: /^[a-zA-Z0-9]{1,20}$/,
    nurse_name: /^[\u4e00-\u9fa5]{1,50}$/,
    nurse_name_eng: /^[a-zA-Z0-9 ]{1,100}$/,
    older_first_age: /^[0-9]{1,3}$/
  };

  Form: any = this.fb.group({
    UserName: [{ value: '', disabled: false }, Validators.required], // 帳號
    Website: [{ value: '', disabled: false }, Validators.required], // 縣市網站連結

    OrganCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構代碼
    OrganName: [{ value: '', disabled: false }, Validators.required], // 醫事機構名稱
    OrganShortName: [{ value: '', disabled: false }, Validators.required], // 醫事機構簡稱
    OrganTel: [{ value: '', disabled: false }, Validators.required], // 醫事機構電話
    OrganContactEmail: [{ value: '', disabled: false }, [Validators.required, Validators.email]], //醫事機構信箱
    livingCityCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構城市
    livingAreaCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構區域
    livingAdress: [{ value: '', disabled: false }, Validators.required], // 醫事機構詳細地址
    OrganStatus: [{ value: '', disabled: false }, [Validators.required]], // 醫事機構狀態
    ContactName: [{ value: '', disabled: false }, [Validators.required]], // 聯絡人姓名
    ContactJobTitle: [{ value: '', disabled: false }, Validators.required], // 聯絡人職稱
    OrganContactTel: [{ value: '', disabled: false }, [Validators.required]], // 聯絡人電話
    IsMedicalInstitutionMail: [{ value: '', disabled: false }, [Validators.required, Validators.email]], // 聯絡人信箱    
    OrganLevel: [{ value: '', disabled: false }, [Validators.required]], // 醫療院所層級
    OwnerPName: [{ value: '', disabled: false }], // 負責人姓名
    PreProcess: [{ value: true, disabled: false }], // 是否為預防接種合約醫療院所
    isPreventiveCareHosp: [{ value: true, disabled: false }], // 是否為兒童預防保健特約院所
    QualStartDate: [{ value: '', disabled: false }], // 醫院評鑑合格校期(起)
    QualEndDate: [{ value: '', disabled: false }], // 醫院評鑑合格校期(訖)
    CreateUser: [{ value: '劉先生', disabled: false }, Validators.required], // 建立人員
    CreateDT: [{ value: '2025/2/27 18:00:00', disabled: false }, Validators.required], // 建立時間
    ModifyUser: [{ value: '劉先生', disabled: false }, Validators.required], // 最後異動人員
    ModifyDT: [{ value: '2025/2/27 18:00:00', disabled: false }, Validators.required], // 最後異動時間
  });

  // Form: any = this.formBuilder.group({
  //   city_area_a: [''],
  //   city_area_b: [''],
  //   match_hosp_city_area_a: [''],
  //   match_hosp_city_area_b: [''],
  //   match_hosp_code: [''],
  //   child_born_sdate: [''],
  //   child_born_edate: [''],
  //   application_status: [''],
  //   application_sdate: [''],
  //   application_edate: [''],
  //   reserve_status: [[]],
  //   ccase_status: [[]],
  //   caseno: [''],
  //   case_kind: [[]],
  //   contact_tel: [''],
  //   contact_email: [''],
  //   parents_idno: [''],
  //   mom_id: [''],
  //   child_id: [''],
  //   reason_query: [''],
  // });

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
        } else if (code_id === 'CASE_KIND') {
          this.case_kind = list;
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

    this.loadingService.OpenLoading();
    this.parentApplyService.search(form_values).pipe(
      finalize(() => {
        this.loadingService.CloseLoading();
      })
    ).subscribe(
      (response: any) => {
        this.data = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  onAdded() {
    this.router.navigate(['/organContent/accountAdded']);
  }

  search_match_hosp_code() {
    const data_import = {
      cityCode: this.Form.controls['match_hosp_city_area_a'].value,
      areaCode: this.Form.controls['match_hosp_city_area_b'].value,
      roleCode: this.Form.controls['match_hosp_role_code']?.value ?? '2'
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

  FromClear() {  
    // 重置整個表單
    this.Form.reset();
  
    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      city_area_a: '',
      city_area_b: '',
      match_hosp_city_area_a: '',
      match_hosp_city_area_b: '',
      match_hosp_code: '',
      child_born_sdate: '',
      child_born_edate: '',
      application_status: '',
      application_sdate: '',
      application_edate: '',
      reserve_status: [],
      ccase_status: [],
      caseno: '',
      case_kind: [],
      contact_tel: '',
      contact_email: '',
      parents_idno: '',
      mom_id: '',
      child_id: '',
      reason_query: ''
    });
  
    // 清空相關的列表
    this.match_hosp_code_list = [];
    
    // 清空搜尋結果
    this.data = [];
  }

  nav(item: any) {
    const ContacCaseNO = item.ContacCaseNO;
    const CaseVerifyCode = item.CaseVerifyCode;
    const obj = {
      ContacCaseNO: ContacCaseNO,
      CaseVerifyCode: CaseVerifyCode
    }
    this.router.navigate(['/parentsApplyContentAdmin/' + ContacCaseNO], { state: obj });
  }
}
