import { ChildCaseService } from './../../../providers/services/child-case.service';
import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl, AbstractControl } from '@angular/forms';
import { CommonApiService } from '../../../providers/services/common-api.service';
import { CityArea } from '../../../../models/city-area.model';
import { AuthService } from '../../auth/auth.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingService } from '../../../providers/services/loading.service';
import { AppInitializationService } from '../../../providers/services/app-initialization';
import { SweetAlertService } from '../../../providers/services/sweetalert.service';
import { OrganService } from '../../../providers/services/organ.service';
import { firstValueFrom } from 'rxjs';

interface CaseItem {
  ReviewStatus: string;
  KidsName: string;
  ChildIdno: string;
  BirthDay: string;
  CaseType: string;
  KidsHopsName: string;
  KidsDoctorName: string;
  CaseEndDate: string;
}


@Component({
  selector: 'app-childCaseModify',
  templateUrl: './childCaseModify.component.html',
  styleUrl: './childCaseModify.component.scss',
})
export class ChildCaseModifyComponent implements OnInit {
  Page_Param: any;
  ori_data: any;
  user_obj: any;
  ori_data_save: any;
  organData: any;
  ChildCaseData: any;

  selectedTab: string = '';
  mode: string = '';
  start = false;
  OrganLabel: string = ''; // 動態控制單位標題文字

  LivingCityCode: string = '';
  LivingAreaCode: string = '';

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  OrganType_list = [];
  OrganLevel_list = [];
  OwnershipType_list = [];
  OwnershipTypeHosp_list = [];
  OwnershipTypeClinic_list = [];
  filteredOwnershipList = [];
  LivingAreaCode_list: any = [];


  RelationType_list = [];
  // CASE_SOURCE_list = [];
  CASE_SOURCE_list: { value: string; sub: string; name: string }[] = [];

  caseList: any[] = [
    {
      ReviewStatus: '1',
      KidsName: '胡小明',
      ChildIdno: 'A123456789',
      ChildSex: '1',
      BirthDay: '2025-05-01',
      CaseType: '1',
      CaseTypeRadio: '',
      CaseSouce3text: '',
      CaseSouce4text: '',
      CaseSouce6text: '',
      TransMedicalInstitutionCode: '139929863',
      TransDoctorName: 'f醫師',
      getCaseDate: '2025-07-01',
      ContactName: '王媽媽',
      ContactIdno: 'A123456789',
      Relation: '1',
      RelationOther: '',
      ContactTel: '0912345678',
      LivingCityCode: '01',
      LivingAreaCode: '0118',
      LivingAdressZip: '100',
      LivingAdress: '仁愛路1號',
      FatherName: '胡爸爸',
      FatherIdno: 'A223456789',
      MotherName: '胡媽媽',
      MotherIdno: 'A323456789',
      Review: '1',
      IsReviewSend: false,
      CreateUserName: '系統管理員',
      CreateDT: '2024-10-01 12:00:00',
      ModifyUserName: '系統管理員',
      ModifyDT: '2025-05-20 19:00:00'
    },
    {
      ReviewStatus: '2',
      KidsName: '周小華',
      ChildIdno: 'B123456789',
      ChildSex: '1',
      BirthDay: '2024-01-01',
      CaseType: '0',
      CaseTypeRadio: ['2'],
      CaseSouce3text: '',
      CaseSouce4text: '',
      CaseSouce6text: '',
      TransMedicalInstitutionCode: '',
      TransDoctorName: '',
      getCaseDate: '',
      ContactName: '周爸爸',
      ContactIdno: 'G123456789',
      Relation: '2',
      RelationOther: '',
      ContactTel: '0922333444',
      LivingCityCode: '12',
      LivingAreaCode: '1201',
      LivingAdressZip: '300',
      LivingAdress: '光復路2號',
      FatherName: '周爸爸',
      FatherIdno: 'B223456789',
      MotherName: '周媽媽',
      MotherIdno: 'B323456789',
      Review: '0',
      IsReviewSend: true,
      ReviewChk1: true,
      ReviewChk2: false,
      ReviewChkOther: false,
      ReviewChk2OtherText: '',
      ReviewChkOtherText: '',
      CreateUserName: '系統管理員',
      CreateDT: '2024-10-01 12:00:00',
      ModifyUserName: '系統管理員',
      ModifyDT: '2025-05-20 19:00:00'
    },
    {
      ReviewStatus: '3',
      KidsName: '林小美',
      ChildIdno: 'C123456789',
      ChildSex: '2',
      BirthDay: '2025-04-10',
      CaseType: '0',
      CaseTypeRadio: ['3', '4'],
      CaseSouce3text: '中央機關指定收案',
      CaseSouce4text: '地方衛生局指定收案',
      CaseSouce6text: '',
      TransMedicalInstitutionCode: '5555566666',
      TransDoctorName: '林醫師',
      getCaseDate: '2025-06-01',
      ContactName: '林媽媽',
      ContactIdno: 'H123456789',
      Relation: '1',
      RelationOther: '',
      ContactTel: '0933555666',
      LivingCityCode: '03',
      LivingAreaCode: '0324',
      LivingAdressZip: '403',
      LivingAdress: '公益路3號',
      FatherName: '林爸爸',
      FatherIdno: 'C223456789',
      MotherName: '林媽媽',
      MotherIdno: 'C323456789',
      Review: '0',
      IsReviewSend: false,
      ReviewChk1: false,
      ReviewChk2: true,
      ReviewChkOther: false,
      ReviewChk2OtherText: '生日誤植',
      ReviewChkOtherText: '',
      CreateUserName: '系統管理員',
      CreateDT: '2024-10-01 12:00:00',
      ModifyUserName: '系統管理員',
      ModifyDT: '2025-05-20 19:00:00'
    },
    {
      ReviewStatus: '4',
      KidsName: '劉小強',
      ChildIdno: 'D123456789',
      ChildSex: '1',
      BirthDay: '2025-01-01',
      CaseType: '0',
      CaseTypeRadio: ['5', '6'],
      CaseSouce3text: '',
      CaseSouce4text: '',
      CaseSouce6text: '社會安全網',
      TransMedicalInstitutionCode: '8753321893',
      TransDoctorName: '張醫師',
      getCaseDate: '2025-05-01',
      ContactName: '劉爸爸',
      ContactIdno: 'I123456789',
      Relation: '2',
      RelationOther: '',
      ContactTel: '0944777888',
      LivingCityCode: '07',
      LivingAreaCode: '0735',
      LivingAdressZip: '802',
      LivingAdress: '三多路4號',
      FatherName: '劉爸爸',
      FatherIdno: 'D223456789',
      MotherName: '劉媽媽',
      MotherIdno: 'D323456789',
      Review: '0',
      IsReviewSend: true,
      ReviewChk1: false,
      ReviewChk2: false,
      ReviewChkOther: true,
      ReviewChk2OtherText: '',
      ReviewChkOtherText: '其他原因說明',
      CreateUserName: '系統管理員',
      CreateDT: '2024-10-01 12:00:00',
      ModifyUserName: '系統管理員',
      ModifyDT: '2025-05-20 19:00:00'
    },
    {
      ReviewStatus: '1',
      KidsName: '何小安',
      ChildIdno: 'E123456789',
      ChildSex: '2',
      BirthDay: '2024-10-01',
      CaseType: '1',
      CaseTypeRadio: '',
      CaseSouce3text: '',
      CaseSouce4text: '',
      CaseSouce6text: '',
      TransMedicalInstitutionCode: '',
      TransDoctorName: '',
      getCaseDate: '',
      ContactName: '何社工',
      ContactIdno: 'J123456789',
      Relation: '5',
      RelationOther: '主責社工',
      ContactTel: '0955999888',
      LivingCityCode: '05',
      LivingAreaCode: '0534',
      LivingAdressZip: '700',
      LivingAdress: '府前路5號',
      FatherName: '何爸爸',
      FatherIdno: 'E223456789',
      MotherName: '何媽媽',
      MotherIdno: 'E323456789',
      Review: '1',
      IsReviewSend: false,
      CreateUserName: '系統管理員',
      CreateDT: '2024-10-01 12:00:00',
      ModifyUserName: '系統管理員',
      ModifyDT: '2025-05-20 19:00:00'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private sweetAlertService: SweetAlertService,
    private organService: OrganService,
    private childCaseService: ChildCaseService
  ) { }

  //#region 初始化
  async ngOnInit(): Promise<void> {
    this.route.queryParams.subscribe(params => {
      this.mode = params['mode'] || 'edit'; // 預設為 edit
    });

    this.user_obj = this.authService.get_usr_obj();
    this.ChildCaseData = this.childCaseService.getChildCaseInfo();

    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        this.loadingService.OpenLoading();
        this.start = true;

        // 取得共用基礎資料
        await Promise.all([
          this.get_code_id('RELATION_TYPE'),
          this.get_code_id('ORGAN_LEVEL'),
          this.get_code_id('ORGAN_TYPE'),
          this.get_code_id('OWNERSHIP_TYPE'),
          this.get_code_id('OWNERSHIP_TYPE_HOSP'),
          this.get_code_id('OWNERSHIP_TYPE_CLINIC'),
          this.get_code_id('CASE_SOURCE'),
          this.get_city_area_code()
        ]);

        if (this.mode === 'edit') {
          // 編輯模式才取得原始資料
          this.ori_data = await this.get_data();
          this.ori_data_save = { ...this.ori_data };
          // this.ori_data = {};
          // this.ori_data_save = {};
        } else {
          // 新增模式：ori_data 給空物件，init 會清空欄位
          this.ori_data = {};
          this.ori_data_save = {};
        }

        // 頁籤狀態
        this.selectedTab = (await this.getSelectedTab()) || '2';

        // 初始化表單 → 空 or 編輯用資料
        await this.form_item_init();

        // 套用欄位邏輯
        this.form_change();

      } catch (error) {
        console.error('初始化過程中發生錯誤:', error);
      } finally {
        this.loadingService.CloseLoading();
      }
    });
  }
  //#endregion

  //#region 表單功能
  Form: any = this.fb.group({
    KidsName: [{ value: '', disabled: false }], // 幼兒姓名
    ChildIdno: [{ value: '', disabled: false }], // 幼兒身分證字號
    ChildSex: [{ value: '', disabled: false }], // 幼兒性別
    parity: [{ value: '', disabled: false }], // 是否為多胞胎
    parity_num: [{ value: 0, disabled: false }], // 同胎次序
    BirthDay: [{ value: '', disabled: false }], // 出生日期
    getCaseDate: [{ value: '', disabled: false }], // 收案日期
    ContactName: [{ value: '', disabled: false }], // 聯絡人姓名
    ContactIdno: [{ value: '', disabled: false }], // 聯絡人身分證字號
    Relation: [{ value: null, disabled: false }], // 關係
    RelationOther: [{ value: '', disabled: false }], // 關係(說明)
    ContactTel: [{ value: '', disabled: false }], // 聯絡電話
    LivingCityCode: [{ value: null, disabled: false }], // 居住縣市
    LivingAreaCode: [{ value: null, disabled: false }], // 居住區域
    LivingAdressZip: [{ value: '', disabled: false }], // 郵政區號
    LivingAdress: [{ value: '', disabled: false }], // 詳細地址
    FatherName: [{ value: '', disabled: false }], // 父親姓名
    FatherIdno: [{ value: '', disabled: false }], // 父親身分證字號
    FDirections: [{ value: '', disabled: false }], // 無法取得父親資料原因
    MotherName: [{ value: '', disabled: false }], // 母親姓名
    MotherIdno: [{ value: '', disabled: false }], // 母親身分證字號
    MDirections: [{ value: '', disabled: false }], // 無法取得母親資料原因
    TransMedicalInstitutionCode: [{ value: '', disabled: false }], // 轉介院所醫事機構代碼
    TransDoctorName: [{ value: '', disabled: false }], // 轉介院所醫師姓名
    CaseType: [{ value: '', disabled: false }], // 個案身分別
    CaseTypeRadio: [{ value: [], disabled: true }], // 指定收案類別
    CaseSouce3text: [{ value: '', disabled: true }], // 其他中央主管機關指定收案(請說明)
    CaseSouce4text: [{ value: '', disabled: true }], // 地方衛生局指定收案(請說明
    CaseSouce6text: [{ value: '', disabled: true }], // 社會安全網(請說明)
    Summary: [{ value: '', disabled: false }], // 幼兒醫療史或健康相關說明
    Review: [{ value: '', disabled: false }], // 行政審查結果
    IsReviewSend: [{ value: false, disabled: false }], // 寄送通知信
    ReviewChk1: [{ value: false, disabled: false }], // 通知函(新生兒轉介卡)未上傳/上傳有誤
    ReviewChk2: [{ value: false, disabled: false }], // 基本資料誤植(身分證/生日/其他)
    ReviewChk2OtherText: [{ value: '', disabled: true }], // 基本資料誤植(身分證/生日/其他)說明
    ReviewChkOther: [{ value: false, disabled: false }], // 其他
    ReviewChkOtherText: [{ value: '', disabled: true }], // 其他說明

    CreateUserName: [{ value: '', disabled: true }], // 建立人員
    CreateDT: [{ value: '', disabled: true }], // 建立時間
    ModifyUserName: [{ value: '', disabled: true }], // 最後異動人員
    ModifyDT: [{ value: '', disabled: true }], // 最後異動時間
  });

  async form_item_init() {
    if (!this.ori_data) return;

    // this.ori_data.OrganLevel = this.ori_data.OrganLevel === '' ? null : this.ori_data.OrganLevel;

    // 先使用 patchValue 來更新整個表單
    this.Form.patchValue(this.ori_data, { emitEvent: false });

    const user = this.user_obj;

    if (!this.ori_data.LivingAreaCode) {
      this.Form.controls['LivingAreaCode'].setValue(null, { emitEvent: false });
    }

    // 處理特定字段的邏輯，如城市和區域的關聯
    if (this.ori_data.LivingCityCode) {
      this.LivingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.LivingCityCode);
      if (user.role_type === '3' || user.role_type === '5') {
        this.Form.controls['LivingCityCode'].disable();
      }
    } else {
      if (user.role_type === '3' || user.role_type === '5') {
        this.Form.controls['LivingCityCode'].disable();
        this.Form.controls['LivingCityCode'].setValue(user.userCitycode);
        this.LivingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === user.userCitycode);
      }
    }

    // 個案身分別-指定收案選單
    const CaseTypeValue = this.Form.get('CaseType')?.value;
    const CaseTypeRadioControl = this.Form.get('CaseTypeRadio');
    if (CaseTypeValue === '0') {
      CaseTypeRadioControl?.enable();
    } else {
      CaseTypeRadioControl?.disable();
      CaseTypeRadioControl?.setValue([]);
    }

    // 指定收案類別說明
    const CaseTypeRadioValue = this.Form.get('CaseTypeRadio')?.value;
    const CaseSouce3textControl = this.Form.get('CaseSouce3text');
    const CaseSouce4textControl = this.Form.get('CaseSouce4text');
    const CaseSouce6textControl = this.Form.get('CaseSouce6text');
    if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('3')) {
      CaseSouce3textControl?.enable();
    } else {
      CaseSouce3textControl?.disable();
      CaseSouce3textControl?.setValue('');
    }
    if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('4')) {
      CaseSouce4textControl?.enable();
    } else {
      CaseSouce4textControl?.disable();
      CaseSouce4textControl?.setValue('');
    }
    if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('6')) {
      CaseSouce6textControl?.enable();
    } else {
      CaseSouce6textControl?.disable();
      CaseSouce6textControl?.setValue('');
    }
  }

  form_change() {
    let OrganRole: string;

    if (this.mode === 'add') {
      OrganRole = this.Form.get('OrganRole')?.value;
    } else {
      OrganRole = this.ori_data?.OrganRole;
    }

    // 更新基本資料標題
    this.setOrganLabel(OrganRole);

    // 監聽 城市代碼 變化 → 決定 區域代碼選單
    this.Form.get('LivingCityCode').valueChanges.subscribe((option: any) => {
      this.LivingAreaCode_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === option
      );
      this.Form.get('LivingAreaCode').setValue(null);
    });

    // 監聽 HospType 改變時，更新 filteredOwnershipList 與 OwnershipCode
    this.Form.get('HospType')?.valueChanges.subscribe((option: string) => {
      this.onHospTypeChange(option);
      this.Form.get('OwnershipCode')?.setValue(null);
    });

    // 個案身分別-指定收案選單監聽
    this.Form.get('CaseType')?.valueChanges.subscribe((value: string) => {
      const CaseTypeRadioControl = this.Form.get('CaseTypeRadio');
      if (value === '0') {
        CaseTypeRadioControl?.enable();   // 啟用多選
      } else {
        CaseTypeRadioControl?.disable();  // 關閉並清空
        CaseTypeRadioControl?.setValue([]);
      }
    });

    // 指定收案類別說明
    this.Form.get('CaseTypeRadio')?.valueChanges.subscribe((value: string[]) => {
      const CaseSouce3textControl = this.Form.get('CaseSouce3text');
      const CaseSouce4textControl = this.Form.get('CaseSouce4text');
      const CaseSouce6textControl = this.Form.get('CaseSouce6text');
      if (Array.isArray(value) && value.includes('3')) {
        CaseSouce3textControl?.enable();
      } else {
        CaseSouce3textControl?.disable();
        CaseSouce3textControl?.setValue('');
      }
      if (Array.isArray(value) && value.includes('4')) {
        CaseSouce4textControl?.enable();
      } else {
        CaseSouce4textControl?.disable();
        CaseSouce4textControl?.setValue('');
      }
      if (Array.isArray(value) && value.includes('6')) {
        CaseSouce6textControl?.enable();
      } else {
        CaseSouce6textControl?.disable();
        CaseSouce6textControl?.setValue('');
      }
    });

    // 監聽 ReviewChk2
    this.Form.get('ReviewChk2').valueChanges.subscribe((checked: any) => {
      const ctrl = this.Form.get('ReviewChk2OtherText');
      if (checked) {
        ctrl.enable();
      } else {
        ctrl.disable();
        ctrl.setValue('');
      }
    });

    // 監聽 ReviewChkOther
    this.Form.get('ReviewChkOther').valueChanges.subscribe((checked: any) => {
      const ctrl = this.Form.get('ReviewChkOtherText');
      if (checked) {
        ctrl.enable();
      } else {
        ctrl.disable();
        ctrl.setValue('');
      }
    });

    // 設定欄位驗證規則
    if (OrganRole === '0' || OrganRole === '1') {
      this.Form.get('OrganRole')?.setValidators([Validators.required]);
      this.Form.get('OrganName')?.setValidators([Validators.required]);
      this.Form.get('UserName')?.setValidators([Validators.required]);
      this.Form.get('ContactName')?.setValidators([Validators.required]);
      this.Form.get('LivingCityCode')?.setValidators([Validators.required]);
      this.Form.get('LivingAreaCode')?.setValidators([Validators.required]);
      this.Form.get('OrganAddress')?.setValidators([Validators.required]);
    } else if (OrganRole === '2') {
      this.Form.get('OrganRole')?.setValidators([Validators.required]);
      this.Form.get('OrganName')?.setValidators([Validators.required]);
      this.Form.get('UserName')?.setValidators([Validators.required]);
      this.Form.get('ContactName')?.setValidators([Validators.required]);
      this.Form.get('LivingCityCode')?.setValidators([Validators.required]);
      this.Form.get('LivingAreaCode')?.setValidators([Validators.required]);
      this.Form.get('OrganAddress')?.setValidators([Validators.required]);
      this.Form.get('OrganCode')?.setValidators([Validators.required]);
      this.Form.get('ContactJobTitle')?.setValidators([Validators.required]);
      this.Form.get('OrganShortName')?.setValidators([Validators.required]);
      this.Form.get('OrganContactTel')?.setValidators([Validators.required]);
      this.Form.get('OrganTel')?.setValidators([Validators.required]);
      this.Form.get('ContactEmail')?.setValidators([Validators.required, Validators.email]);
      this.Form.get('OrganContactEmail')?.setValidators([Validators.required, Validators.email]);
      this.Form.get('OrganLevel')?.setValidators([Validators.required]);
      this.Form.get('OrganStatus')?.setValidators([Validators.required]);
      this.Form.get('HospType')?.setValidators([Validators.required]);
      this.Form.get('OwnershipCode')?.setValidators([Validators.required]);

      // ❗️新增條件：只有新增模式才要主動預設 hospType & ownershipCode
      if (this.mode === 'add') {
        const hospType = this.Form.get('HospType')?.value || null;
        this.Form.get('HospType')?.setValue(hospType); // 觸發 valueChanges
        // onHospTypeChange 已在 valueChanges 中觸發過
        setTimeout(() => {
          const ownershipCode = this.Form.get('OwnershipCode')?.value || null;
          this.Form.get('OwnershipCode')?.setValue(ownershipCode);
        });
      }
    }

    this.Form.updateValueAndValidity();
  }


  onHospTypeChange(hospType: string | null): void {
    if (hospType === '1') {
      this.filteredOwnershipList = this.OwnershipTypeHosp_list;
    } else if (hospType === '2') {
      this.filteredOwnershipList = this.OwnershipTypeClinic_list;
    } else {
      this.filteredOwnershipList = [];
    }
  }

  private setOrganLabel(OrganRole: string): void {
    if (OrganRole === '0') {
      this.OrganLabel = '管理中心';
    } else if (OrganRole === '1') {
      this.OrganLabel = '衛生局';
    } else if (OrganRole === '2') {
      this.OrganLabel = '醫療院所';
    } else {
      this.OrganLabel = '單位';
    }
  }


  //#endregion

  //#region 獲取資料功能
  async get_data() {
    const KidsName = this.ChildCaseData.KidsName;
    const ChildIdno = this.ChildCaseData.ChildIdno;

    // const OrganName = this.organData.OrganName;
    // const OrganCode = this.organData.OrganCode;

    // 檢查 OrganName 是否為空或 undefined
    if (!KidsName) {
      return Promise.resolve({}); // 直接回傳空物件
    }

    const data_import: any = { KidsName, ChildIdno };

    // 到測試陣列查找資料並return
    const foundCase = this.caseList.find(
      item => item.KidsName === data_import.KidsName && item.ChildIdno === data_import.ChildIdno
    );
    return foundCase ? foundCase : {};


    // return new Promise((resolve, reject) => {
    //   this.commonApiService.get_organ_list_by(data_import).subscribe(
    //     (response: any[]) => { // 直接將 response 視為陣列
    //       if (Array.isArray(response) && response.length > 0) {
    //         resolve(response[0]); // 取第一個元素
    //       } else {
    //         resolve({}); // 回傳空物件
    //       }
    //     },
    //     (error) => {
    //       reject(error);
    //     }
    //   );
    // });
  }

  async get_city_area_code() {
    return new Promise((resolve) => {
      this.commonApiService.getCityArea().subscribe(
        (data) => {
          this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
          this.cityAreaB = data.filter((options: any) => options.areaType === 'B');
          resolve('');
        },
        (error) => {
          console.error('CityArea search error:', error);
          resolve('');
        }
      );
    })
  }

  get_code_id(code_id: string) {
    const data_import = {
      CODE_ID: code_id,
    };

    return new Promise((resolve) => {
      this.commonApiService.get_code_id(data_import).subscribe(
        (response: any) => {
          const list = response.map((option: any) => {
            return {
              'name': option.codeDtlDesc,
              'value': option.codeNo,
              'sub': option.codeValue
            }
          });
          if (code_id === 'RELATION_TYPE') {
            this.RelationType_list = list;
          } else if (code_id === 'ORGAN_LEVEL') {
            this.OrganLevel_list = list;
          } else if (code_id === 'ORGAN_TYPE') {
            this.OrganType_list = list;
          } else if (code_id === 'OWNERSHIP_TYPE') {
            this.OwnershipType_list = list;
          } else if (code_id === 'OWNERSHIP_TYPE_HOSP') {
            this.OwnershipTypeHosp_list = list;
          } else if (code_id === 'OWNERSHIP_TYPE_CLINIC') {
            this.OwnershipTypeClinic_list = list;
          } else if (code_id === 'CASE_SOURCE') {
            this.CASE_SOURCE_list = list.filter((item: any) => item.name === '指定收案');
          }
          resolve('');
        },
        (error) => {
          resolve('');
          console.error('查詢失敗:', error);
        }
      );
    });
  }

  getSelectedTab() {
    // 取得登入資訊
    return this.authService.get_storage_usr().then(() => {
      // 確保 user_obj 存在再進行判斷
      if (!this.user_obj || this.user_obj.ProcessUnit === undefined) {
        console.error("user_obj 未定義或 ProcessUnit 缺失");
        return null;
      }

      this.selectedTab = '2'

      return this.selectedTab;
    }).catch(error => {
      console.error("取得使用者資訊時發生錯誤：", error);
      return null;
    });
  }
  //#endregion

  //#region 按鈕相關功能
  async onAcceptCase() {
    const formValues = this.Form.getRawValue();
    const requestData = { ...formValues };
    let modeName = '更新';

    // 表單驗證失敗則跳出
    if (!this.Form.valid) {
      await this.sweetAlertService.showError('請檢查必填欄位是否正確填寫');
      return;
    }

    // 檢查資料是否重複
    if (this.mode === 'add') {
      modeName = '新增';
      try {
        let data_import;
        if (formValues.OrganRole === '0') {
          data_import = {
            OrganCode: formValues.OrganCode,
            OrganName: formValues.OrganName // 管理中心沒有OrganCode所以加OrganName
          };
        } else {
          data_import = {
            OrganCode: formValues.OrganCode,
          };
        }

        const response = await firstValueFrom(this.commonApiService.get_organ_list_by(data_import));
        if (response && response.length > 0) {
          await this.sweetAlertService.showError(
            `系統已存在${this.OrganLabel}【${response[0].OrganCode}】，<br>請至編輯頁面更新資料`
          );
          return;
        }
      } catch (error) {
        console.error('取得資料時發生錯誤:', error);
      }
    }

    this.loadingService.OpenLoading();

    try {
      // 設定 OrganRole，並移除不必要的欄位
      requestData.OrganRole = requestData.OrganLevel ? '2' : '1';
      ['UserName', 'CreateUserName', 'ModifyUserName'].forEach(field => delete requestData[field]);
      await firstValueFrom(this.organService.organ_update(requestData));

      //發送成功訊息
      let resultMessage = `${this.OrganLabel}【${requestData.OrganCode}】資料${modeName}成功`;
      await this.sweetAlertService.showSuccess(resultMessage);

      this.router.navigateByUrl('/organManagement');

    } catch (err) {
      // 錯誤訊息處理
      let errorMessage = '更新過程中發生未知錯誤';
      if (err instanceof HttpErrorResponse) {
        errorMessage = err.error?.message || `HTTP Error: ${err.status}`;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      } else {
        errorMessage = JSON.stringify(err);
      }

      await this.sweetAlertService.showError(`資料${modeName}失敗: ${errorMessage}`);

    } finally {
      this.loadingService.CloseLoading();
      // this.router.navigate(['/organContent/organModify'], { queryParams: { mode: 'edit' } });
      this.ngOnInit();
    }
  }

  back() {
    // 清空表單
    if (this.Form) {
      this.Form.reset();
    }

    // 清空暫存資料
    this.ori_data = null;
    this.ori_data_save = null;

    // 導航回 /organManagement
    this.router.navigateByUrl('/childCaseManagement');
  }
  //#endregion

  //#region 狀態相關功能
  toggleOrganStatus() {
    const currentStatus = this.Form.get('OrganStatus')?.value;

    const user = this.user_obj;
    const OrganRoleType = user.role_type === null ? "" : user.role_type;

    // 限制[醫療院所]無法變更狀態
    if (OrganRoleType !== '5') {
      let newStatus = 'Y'; // 預設切換為 Y
      if (currentStatus === 'Y') {
        newStatus = 'N';
      } else {
        newStatus = 'Y';
      }
      this.Form.patchValue({ OrganStatus: newStatus });
    }
  }

  getOrganStatusLabel(status: string): string {
    switch (status) {
      case 'Y': return '啟用';
      case 'N': return '停用';
      default: return '未知';
    }
  }

  get OrganStatusControl() {
    return this.Form.get('OrganStatus');
  }
  //#endregion

  showRelationOther(): boolean {
    const value = this.Form.get('Relation')?.value;
    return value === '4' || value === '5' || value === '6';
  }

  uploadedFileName: string = '';

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.uploadedFileName = input.files[0].name;
      // 這裡可以進一步處理檔案上傳
    } else {
      this.uploadedFileName = '';
    }
  }

  // 同居住地址
  same_address(event: any, type: string) {
    const ev = event;
    if (type === '1') {
      if (ev.target.checked) {
        this.Form.controls['FatherName'].setValue(this.Form.controls['ContactName'].value);
        this.Form.controls['FatherIdno'].setValue(this.Form.controls['ContactIdno'].value);
      } else {
        this.Form.controls['FatherName'].setValue('');
        this.Form.controls['FatherIdno'].setValue('');
      }
    } else if (type === '2') {
      if (ev.target.checked) {
        this.Form.controls['MotherName'].setValue(this.Form.controls['ContactName'].value);
        this.Form.controls['MotherIdno'].setValue(this.Form.controls['ContactIdno'].value);
      } else {
        this.Form.controls['MotherName'].setValue('');
        this.Form.controls['MotherIdno'].setValue('');
      }
    }
  }

  getCaseTypeTooltip(): string {
    const selectedValues = this.Form?.get('caseTypeRadio')?.value;
    if (!selectedValues || selectedValues.length === 0) {
      return '尚未選擇';
    }

    const selectedItems = this.CASE_SOURCE_list
      .filter(item => selectedValues.includes(item.value))
      .map(item => item.sub);

    return selectedItems.join('、');
  }

  openMohwQuery(): void {
    window.open('https://ma.mohw.gov.tw/Accessibility');
  }
}
