import { resolve } from 'node:path';
import { ChildCaseService } from './../../../providers/services/child-case.service';
import { AccountService } from '../../../providers/services/account.service'
import { Component, Injector, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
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
import { MatDialog } from '@angular/material/dialog';
import { SignaturePadDialogComponent } from '../../../components/signature_pad/signature-pad-dialog.component';
import { IdNumberValidator } from '../../../providers/services/verification.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { RouteReuseStrategy } from '@angular/router';
import { RouterStrategy } from '../../../routecache';
import { MatMonthView } from '@angular/material/datepicker';

dayjs.extend(utc);
dayjs.extend(timezone);

@Component({
  selector: 'app-childCaseModify',
  templateUrl: './childCaseModify.component.html',
  styleUrl: './childCaseModify.component.scss',
})
export class ChildCaseModifyComponent implements OnInit {
  searchMode: string = 'A'; // 預設完整查詢
  roleType: string = '';
  childeditinfo: any;

  Page_Param: any;
  ori_data: any;
  ori_data_save: any;
  user_obj: any;
  ChildCaseData: any;

  selectedTab: string = '';
  mode: string = '';
  start = false;
  OrganLabel: string = ''; // 動態控制單位標題文字

  sigDescription: string = '線上簽名';
  sigFileID: string = '';
  sigFileName: string = '';
  signatureUrl: string | null = null;
  oldsignatureUrl: string | null = null;

  refDescription: string = '通知函(新生兒轉介卡)';
  refFileID: string = '';
  refFileName: string = '';
  tempReferralName: string = '';

  LivingCityCode: string = '';
  LivingAreaCode: string = '';

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  LivingAreaCode_list: any = [];

  RelationType_list = [];
  CASE_SOURCE_list: { value: string; sub: string; name: string }[] = [];
  SOCIAL_SAFETY_list = [];

  dbdoctor: any = {};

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
    private childCaseService: ChildCaseService,
    private accountService: AccountService,
    private dialog: MatDialog,
    private sanitizer: DomSanitizer,
    private injector: Injector
  ) { }

  //#region 初始化
  async ngOnInit(): Promise<void> {
    this.route.queryParams.subscribe(params => {
      this.mode = params['mode'] || 'edit'; // 預設為 edit
    });

    this.user_obj = this.authService.get_usr_obj();
    this.roleType = this.user_obj.role_type;
    this.ChildCaseData = this.childCaseService.getChildCaseInfo();

    if (this.user_obj.role_type === '7') {
      this.dbdoctor = this.accountService.getBdDoctor();
    }

    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        this.loadingService.OpenLoading();
        this.start = true;

        // 取得共用基礎資料
        await Promise.all([
          this.get_code_id('RELATION_TYPE'),
          this.get_code_id('CASE_SOURCE'),
          this.get_code_id('SOCIAL_SAFETY'),
          this.get_city_area_code()
        ]);

        // 根據角色決定查詢模式
        this.tabSwitch();

        if (this.mode === 'edit') {
          // 編輯模式才取得原始資料
          this.ori_data = await this.get_data();
          this.ori_data_save = { ...this.ori_data };
        } else if (this.mode === 'accept') {
          const CaseInfo = this.childCaseService.getChildCaseInfo()
          this.ori_data = CaseInfo;
          this.ori_data_save = { ...CaseInfo }; // 建議也備份
        } else {
          const CaseInfo = this.childCaseService.getChildCaseInfo()
          if (CaseInfo) {
            // 重複收案查詢開啟新單帶入身分證跟生日
            this.ori_data = {
              ChildIdno: CaseInfo.ChildIdno,
              BirthDay: CaseInfo.BirthDay
            }
          } else {
            // 新增模式：ori_data 給空物件，init 會清空欄位
            this.ori_data = {};
            this.ori_data_save = {};
          }
        }

        // 頁籤狀態
        const path = this.ChildCaseData?.httpPath;
        if (path) {
          this.selectedTab = '1';
        } else {
          this.selectedTab = (await this.getSelectedTab()) || '2';
        }


        // 初始化表單 → 空 or 編輯用資料
        await this.form_item_init();
        await this.form_item_init_assign();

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
    KidsName: [{ value: '', disabled: false }, Validators.required], // 幼兒姓名
    ChildIdno: [{ value: '', disabled: false }, [Validators.required]], // 幼兒身分證
    // ChildIdno: [{ value: '', disabled: false }, [Validators.required, IdNumberValidator()]], // 幼兒身分證
    noChildIdno: [{ value: false, disabled: false }], // 沒有幼兒身分證
    ChildSex: [{ value: '', disabled: false }, Validators.required], // 幼兒性別
    parity: [{ value: '1', disabled: false }, Validators.required], // 是否為多胞胎
    parity_num: [{ value: '', disabled: true }, Validators.required], // 同胎次序
    BirthDay: [{ value: '', disabled: false }, Validators.required], // 出生日期
    getCaseDate: [{ value: '', disabled: false }, Validators.required], // 收案日期
    ContactName: [{ value: '', disabled: false }, Validators.required], // 聯絡人姓名
    ContactIdno: [{ value: '', disabled: false }, Validators.required], // 聯絡人身分證字號
    // ContactIdno: [{ value: '', disabled: false }, [Validators.required, IdNumberValidator()]], // 聯絡人身分證字號
    Relation: [{ value: null, disabled: false }, Validators.required], // 關係
    RelationOther: [{ value: '', disabled: true }], // 關係(說明)
    ReferralFileName: [{ value: null, disabled: false }], // 通知函(新生兒轉介卡)
    ContactTel: [{ value: '', disabled: false }, Validators.required], // 聯絡電話
    LivingCityCode: [{ value: null, disabled: false }, Validators.required], // 居住縣市
    LivingAreaCode: [{ value: null, disabled: false }, Validators.required], // 居住區域
    LivingAdressZip: [{ value: '', disabled: false }, Validators.required], // 郵政區號
    LivingAdress: [{ value: '', disabled: false }, Validators.required], // 詳細地址
    isFDataSource: [{ value: false, disabled: false }], // 同聯絡人資料(父親)
    // FDataSource: [{ value: false, disabled: false }], // 同聯絡人資料(父親)不知道什麼
    noFatherIdno: [{ value: false, disabled: false }], // 暫無父親身分證
    FatherName: [{ value: '', disabled: false }], // 父親姓名
    FatherIdno: [{ value: '', disabled: false }, [Validators.required]], // 父親身分證字號
    // FatherIdno: [{ value: '', disabled: false }, [Validators.required, IdNumberValidator()]], // 父親身分證字號
    FDirections: [{ value: '', disabled: true }], // 無法取得父親資料原因
    isMDataSource: [{ value: false, disabled: false }], // 同聯絡人資料(母親)
    // MDataSource: [{ value: false, disabled: false }], // 同聯絡人資料(母親)不知道是什麼
    noMotherIdno: [{ value: false, disabled: false }], // 暫無母親身分證
    MotherName: [{ value: '', disabled: false }], // 母親姓名
    MotherIdno: [{ value: '', disabled: false }, [Validators.required]], // 母親身分證字號
    // MotherIdno: [{ value: '', disabled: false }, [Validators.required, IdNumberValidator()]], // 母親身分證字號
    MDirections: [{ value: '', disabled: true }], // 無法取得母親資料原因
    TransMedicalInstitutionCode: [{ value: '', disabled: false }], // 轉介院所醫事機構代碼
    TransDoctorName: [{ value: '', disabled: false }], // 轉介院所醫師姓名
    SignatureFileName: [{ value: '', disabled: false }], // 線上簽名

    CaseType: [{ value: '', disabled: false }, Validators.required], // 個案身分別
    CaseTypeRadio: [{ value: [], disabled: true }], // 指定收案類別
    CaseSouce6Type: [{ value: null, disabled: true }], // 社會安全網類型
    // CaseSourceText3: [{ value: '', disabled: true }], // 其他中央主管機關指定收案(請說明)
    CaseSourceText4: [{ value: '', disabled: true }], // 地方衛生局指定收案(請說明
    CaseSourceText6: [{ value: '', disabled: true }], // 社會安全網(請說明)
    Summary: [{ value: '', disabled: false }], // 幼兒醫療史或健康相關說明

    // 以下衛生局才顯示
    Review: [{ value: '', disabled: false }], // 行政審查結果
    IsReviewSend: [{ value: '', disabled: false }], // 寄送通知信
    ReviewChk1: [{ value: false, disabled: false }], // 通知函(新生兒轉介卡)未上傳/上傳有誤
    ReviewChk2: [{ value: false, disabled: false }], // 基本資料誤植(身分證/生日/其他)
    ReviewChk2OtherText: [{ value: '', disabled: true }], // 基本資料誤植(身分證/生日/其他)說明
    ReviewChkOther: [{ value: '', disabled: false }], // 其他
    ReviewChkOtherText: [{ value: '', disabled: true }], // 其他說明

    CreateUserName: [{ value: '', disabled: true }], // 建立人員
    CreateDT: [{ value: '', disabled: true }], // 建立時間
    ModifyUserName: [{ value: '', disabled: true }], // 最後異動人員
    ModifyDT: [{ value: '', disabled: true }], // 最後異動時間

    IsTemp: [{ value: false, disabled: false }], //是否為暫存
  });

  async form_item_init() {
    const user = this.user_obj;

    if (!this.ori_data) return;

    // 先使用 patchValue 來更新整個表單
    this.Form.patchValue(this.ori_data, { emitEvent: false });

    // 更新noChildIdno
    if (this.Form.get('noChildIdno')?.value === true) {
      const childIdnoControl = this.Form.get('ChildIdno');
      childIdnoControl.clearValidators();
      childIdnoControl.disable();
      childIdnoControl.setValue('');

      childIdnoControl.updateValueAndValidity();
    }

    // 更新noFatherIdno
    if (this.Form.get('noFatherIdno')?.value === true) {
      const FatherIdnoControl = this.Form.get('FatherIdno');
      const FDirectionsControl = this.Form.get('FDirections');
      FatherIdnoControl.clearValidators();
      FatherIdnoControl.disable();
      FatherIdnoControl.setValue('');

      FDirectionsControl.setValidators([Validators.required]);
      FDirectionsControl.enable();

      FatherIdnoControl.updateValueAndValidity();
      FDirectionsControl.updateValueAndValidity();
    }

    // 更新noMotherIdno
    if (this.Form.get('noMotherIdno')?.value === true) {
      const MotherIdnoControl = this.Form.get('MotherIdno');
      const MDirectionsControl = this.Form.get('MDirections');
      MotherIdnoControl.clearValidators();
      MotherIdnoControl.disable();
      MotherIdnoControl.setValue('');

      MDirectionsControl.setValidators([Validators.required]);
      MDirectionsControl.enable();

      MotherIdnoControl.updateValueAndValidity();
      MDirectionsControl.updateValueAndValidity();
    }

    const Relation = this.Form.get('Relation')?.value;
    if (Relation === '4' || Relation === '5' || Relation === '6') {
      this.Form.get('RelationOther').enable()
      this.Form.get('RelationOther').updateValueAndValidity();
    }

    // 帶入父親資料
    if (this.Form.get('isFDataSource')?.value === true) {
      const ContactNameControl = this.Form.get('ContactName');
      const ContactIdnoControl = this.Form.get('ContactIdno');
      this.Form.get('FatherName').setValue(ContactNameControl?.value);
      this.Form.get('FatherIdno').setValue(ContactIdnoControl?.value);
    }


    // 帶入母親資料
    if (this.Form.get('isMDataSource')?.value === true) {
      const ContactNameControl = this.Form.get('ContactName');
      const ContactIdnoControl = this.Form.get('ContactIdno');
      this.Form.get('MotherName').setValue(ContactNameControl?.value);
      this.Form.get('MotherIdno').setValue(ContactIdnoControl?.value);
    }


    // 單獨將通知函檔名帶入uploadedFileName
    if (this.ori_data.ReferralFileID) {
      this.refFileName = this.Form.get('ReferralFileName')?.value;
      this.refFileID = this.ori_data.ReferralFileID;
    }

    // 若有簽名檔，初始化預覽路徑
    if (this.ori_data.SignatureFileID) {
      this.sigFileName = this.Form.get('SignatureFileName')?.value;
      this.sigFileID = this.ori_data.SignatureFileID;
      this.oldsignatureUrl = `/admin/uploads/signature/${this.sigFileName}`;
    }

    if (this.ori_data.ReviewChk2) {
      this.Form.get('ReviewChk2OtherText').enable();
    }

    if (this.ori_data.ReviewChkOther) {
      this.Form.get('ReviewChkOtherText').enable();
    }

    if (!this.ori_data.LivingAreaCode) {
      this.Form.controls['LivingAreaCode'].setValue(null, { emitEvent: false });
    }

    // 初始化居住地區域列表
    if (this.ori_data.LivingCityCode) {
      this.LivingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.LivingCityCode);
    }

    // 個案身分別-指定收案選單
    const CaseTypeValue = this.Form.get('CaseType')?.value;
    const CaseTypeRadioControl = this.Form.get('CaseTypeRadio');
    // if (CaseTypeValue === '1') {
    //   this.Form.get('CaseType').setValue('1');
    // }

    if (CaseTypeValue === '2') {
      CaseTypeRadioControl?.enable();
    } else {
      CaseTypeRadioControl?.disable();
      CaseTypeRadioControl?.setValue([]);
    }

    // 指定收案類別說明
    const CaseTypeRadioValue = this.Form.get('CaseTypeRadio')?.value;
    // const CaseSourceText3Control = this.Form.get('CaseSourceText3');
    const CaseSourceText4Control = this.Form.get('CaseSourceText4');
    const CaseSourceText6Control = this.Form.get('CaseSourceText6');
    const CaseSouce6TypeControl = this.Form.get('CaseSouce6Type');

    // if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('3')) {
    //   CaseSourceText3Control?.enable();
    // } else {
    //   CaseSourceText3Control?.disable();
    //   CaseSourceText3Control?.setValue('');
    // }
    if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('4')) {
      CaseSourceText4Control?.enable();
    } else {
      CaseSourceText4Control?.disable();
      CaseSourceText4Control?.setValue('');
    }
    if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('6')) {
      CaseSourceText6Control?.enable();
      CaseSouce6TypeControl?.enable();
    } else {
      CaseSourceText6Control?.disable();
      CaseSourceText6Control?.setValue('');
      CaseSouce6TypeControl?.disable();
      CaseSouce6TypeControl?.setValue(null);
    }

    // 停用身分類別區塊欄位(擺最後)
    if (user.ProcessUnit === '2') {
      if (this.mode === 'edit') {
        this.Form.get('CaseType')?.disable();
        this.Form.get('CaseTypeRadio')?.disable();
        this.Form.get('CaseSouce6Type')?.disable();
        // this.Form.get('CaseSourceText3')?.disable();
        this.Form.get('CaseSourceText6')?.disable();
        this.Form.get('Summary')?.disable();
      }
    }
  }

  form_change() {
    let OrganRole: string;

    if (this.mode === 'add') {
      OrganRole = this.Form.get('OrganRole')?.value;
    } else {
      OrganRole = this.ori_data?.OrganRole;
    }

    // 監聽 "是否為多胞胎" 的變化
    this.Form.get('parity')?.valueChanges.subscribe((value: string) => {
      if (value === '1') { // 否
        this.Form.get('parity_num')?.disable(); // 禁用同胎次序
        this.Form.get('parity_num')?.setValue(0); // 清空值
      } else if (value === '2') { // 是
        this.Form.get('parity_num')?.enable(); // 啟用同胎次序
        this.Form.get('parity_num')?.setValue(1); // 設置預設值
      }
    });

    // 監聽 城市代碼 變化 → 決定 區域代碼選單
    this.Form.get('LivingCityCode').valueChanges.subscribe((option: any) => {
      this.LivingAreaCode_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === option
      );
      this.Form.get('LivingAreaCode').setValue(null);
    });

    // 監聽 城市區域 帶入 郵遞區號
    this.Form.get('LivingAreaCode')?.valueChanges.subscribe((areaCode: string) => {
      const area = this.cityAreaB.find(area => area.areaCode === areaCode);
      const zipCode = area?.zipCode || '';

      this.Form.get('LivingAdressZip')?.setValue(zipCode);
    });

    // 個案身分別-指定收案選單監聽
    this.Form.get('CaseType')?.valueChanges.subscribe((value: string) => {
      const radioControl = this.Form.get('CaseTypeRadio');
      const safetyControl = this.Form.get('SocialSafetySelect');

      if (value === '2') {
        radioControl?.enable();
      } else {
        radioControl?.disable();
        radioControl?.setValue([]);
        safetyControl?.disable();
        safetyControl?.setValue(null);
      }
    });

    // 指定收案類別說明
    this.Form.get('CaseTypeRadio')?.valueChanges.subscribe((value: string[]) => {
      // const CaseSourceText3Control = this.Form.get('CaseSourceText3');
      const CaseSourceText4Control = this.Form.get('CaseSourceText4');
      const CaseSourceText6Control = this.Form.get('CaseSourceText6');
      const CaseSouce6TypeControl = this.Form.get('CaseSouce6Type');

      if (Array.isArray(value) && value.includes('4')) {
        CaseSourceText4Control?.enable();
        CaseSourceText4Control.setValidators(Validators.required);
      } else {
        CaseSourceText4Control?.disable();
        CaseSourceText4Control?.setValue('');
      }
      CaseSourceText4Control?.updateValueAndValidity();

      if (Array.isArray(value) && value.includes('6')) {
        CaseSourceText6Control?.enable();
        CaseSourceText6Control.setValidators(Validators.required);
        CaseSouce6TypeControl?.enable();
      } else {
        CaseSourceText6Control?.disable();
        CaseSourceText6Control?.setValue('');
        CaseSouce6TypeControl?.disable();
        CaseSouce6TypeControl?.setValue(null);
      }
      CaseSourceText6Control?.updateValueAndValidity();
      CaseSouce6TypeControl?.updateValueAndValidity();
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

    // 監聽 noChildIdno
    this.Form.get('noChildIdno').valueChanges.subscribe((checked: boolean) => {
      const childIdnoControl = this.Form.get('ChildIdno');
      if (checked) {
        childIdnoControl.clearValidators();
        childIdnoControl.disable();
        childIdnoControl.setValue('');
      } else {
        // childIdnoControl.setValidators([Validators.required, IdNumberValidator()]);
        childIdnoControl.setValidators([Validators.required]);
        childIdnoControl.enable();
      }
      childIdnoControl.updateValueAndValidity();
    });

    // 監聽 noFatherIdno
    this.Form.get('noFatherIdno').valueChanges.subscribe((checked: boolean) => {
      const FatherIdnoControl = this.Form.get('FatherIdno');
      const FDirectionsControl = this.Form.get('FDirections');

      if (checked) {
        FatherIdnoControl.clearValidators();
        FatherIdnoControl.disable();
        FatherIdnoControl.setValue('');

        FDirectionsControl.setValidators([Validators.required]);
        FDirectionsControl.enable();
      } else {
        // FatherIdnoControl.setValidators([Validators.required, IdNumberValidator()]);
        FatherIdnoControl.setValidators([Validators.required]);
        FatherIdnoControl.enable();

        FDirectionsControl.clearValidators();
        FDirectionsControl.disable();
        FDirectionsControl.setValue('');
      }
      FatherIdnoControl.updateValueAndValidity();
      FDirectionsControl.updateValueAndValidity();
    });

    // 監聽 noMotherIdno
    this.Form.get('noMotherIdno').valueChanges.subscribe((checked: boolean) => {
      const MotherIdnoControl = this.Form.get('MotherIdno');
      const MDirectionsControl = this.Form.get('MDirections');

      if (checked) {
        MotherIdnoControl.clearValidators();
        MotherIdnoControl.disable();
        MotherIdnoControl.setValue('');

        MDirectionsControl.setValidators([Validators.required]);
        MDirectionsControl.enable();
      } else {
        // MotherIdnoControl.setValidators([Validators.required, IdNumberValidator()]);
        MotherIdnoControl.setValidators([Validators.required]);
        MotherIdnoControl.enable();

        MDirectionsControl.clearValidators();
        MDirectionsControl.disable();
        MDirectionsControl.setValue('');
      }
      MotherIdnoControl.updateValueAndValidity();
      MDirectionsControl.updateValueAndValidity();
    });

    this.Form.updateValueAndValidity();

    // 監聽 Relation
    this.Form.get('Relation').valueChanges.subscribe((value: string) => {
      const relationOtherControl = this.Form.get('RelationOther');
      if (['4', '5', '6'].includes(value)) {
        relationOtherControl.enable();
        relationOtherControl.setValidators(Validators.required);
      } else {
        relationOtherControl.disable();
        relationOtherControl.clearValidators();
        relationOtherControl.setValue('');
      }
      relationOtherControl.updateValueAndValidity();
    });

    // 監聽 FDataSource
    this.Form.get('isFDataSource').valueChanges.subscribe((checked: any) => {
      if (checked) {
        this.Form.controls['FatherName'].setValue(this.Form.controls['ContactName'].value);
        this.Form.controls['FatherIdno'].setValue(this.Form.controls['ContactIdno'].value);
      } else {
        this.Form.controls['FatherName'].setValue('');
        this.Form.controls['FatherIdno'].setValue('');
      }
    });

    // 監聽 MDataSource
    this.Form.get('isMDataSource').valueChanges.subscribe((checked: any) => {
      if (checked) {
        this.Form.controls['MotherName'].setValue(this.Form.controls['ContactName'].value);
        this.Form.controls['MotherIdno'].setValue(this.Form.controls['ContactIdno'].value);
      } else {
        this.Form.controls['MotherName'].setValue('');
        this.Form.controls['MotherIdno'].setValue('');
      }
    });
  }

  async form_item_init_assign() {
    const user = this.user_obj;

    if (!this.ori_data) return;

    // 先使用 patchValue 來更新整個表單
    this.Form.patchValue(this.ori_data, { emitEvent: false });

    // 改非必填
    const getCaseDateControl = this.Form.get('getCaseDate');
    getCaseDateControl.clearValidators();
    getCaseDateControl.updateValueAndValidity();

    const ContactNameControl = this.Form.get('ContactName');
    ContactNameControl.clearValidators();
    ContactNameControl.updateValueAndValidity();

    const ContactIdnoControl = this.Form.get('ContactIdno');
    ContactIdnoControl.clearValidators();
    ContactIdnoControl.updateValueAndValidity();

    const RelationControl = this.Form.get('Relation');
    RelationControl.clearValidators();
    RelationControl.updateValueAndValidity();

    const ContactTelControl = this.Form.get('ContactTel');
    ContactTelControl.clearValidators();
    ContactTelControl.updateValueAndValidity();

    const LivingCityCodeControl = this.Form.get('LivingCityCode');
    LivingCityCodeControl.clearValidators();
    LivingCityCodeControl.updateValueAndValidity();

    const LivingAreaCodeControl = this.Form.get('LivingAreaCode');
    LivingAreaCodeControl.clearValidators();
    LivingAreaCodeControl.updateValueAndValidity();

    const LivingAdressZipControl = this.Form.get('LivingAdressZip');
    LivingAdressZipControl.clearValidators();
    LivingAdressZipControl.updateValueAndValidity();

    const LivingAdressControl = this.Form.get('LivingAdress');
    LivingAdressControl.clearValidators();
    LivingAdressControl.updateValueAndValidity();



    // 更新noChildIdno
    if (this.Form.get('noChildIdno')?.value === true) {
      const childIdnoControl = this.Form.get('ChildIdno');
      childIdnoControl.clearValidators();
      childIdnoControl.disable();
      childIdnoControl.setValue('');

      childIdnoControl.updateValueAndValidity();
    }

    // 更新noFatherIdno
    if (this.Form.get('noFatherIdno')?.value === true) {
      const FatherIdnoControl = this.Form.get('FatherIdno');
      const FDirectionsControl = this.Form.get('FDirections');
      FatherIdnoControl.clearValidators();
      FatherIdnoControl.disable();
      FatherIdnoControl.setValue('');

      FDirectionsControl.setValidators([Validators.required]);
      FDirectionsControl.enable();

      FatherIdnoControl.updateValueAndValidity();
      FDirectionsControl.updateValueAndValidity();
    }

    // 更新noMotherIdno
    if (this.Form.get('noMotherIdno')?.value === true) {
      const MotherIdnoControl = this.Form.get('MotherIdno');
      const MDirectionsControl = this.Form.get('MDirections');
      MotherIdnoControl.clearValidators();
      MotherIdnoControl.disable();
      MotherIdnoControl.setValue('');

      MDirectionsControl.setValidators([Validators.required]);
      MDirectionsControl.enable();

      MotherIdnoControl.updateValueAndValidity();
      MDirectionsControl.updateValueAndValidity();
    }

    const Relation = this.Form.get('Relation')?.value;
    if (Relation === '4' || Relation === '5' || Relation === '6') {
      this.Form.get('RelationOther').enable()
      this.Form.get('RelationOther').updateValueAndValidity();
    }

    // 帶入父親資料
    if (this.Form.get('isFDataSource')?.value === true) {
      const ContactNameControl = this.Form.get('ContactName');
      const ContactIdnoControl = this.Form.get('ContactIdno');
      this.Form.get('FatherName').setValue(ContactNameControl?.value);
      this.Form.get('FatherIdno').setValue(ContactIdnoControl?.value);
    }

    // 帶入母親資料
    if (this.Form.get('isMDataSource')?.value === true) {
      const ContactNameControl = this.Form.get('ContactName');
      const ContactIdnoControl = this.Form.get('ContactIdno');
      this.Form.get('MotherName').setValue(ContactNameControl?.value);
      this.Form.get('MotherIdno').setValue(ContactIdnoControl?.value);
    }

    if (!this.ori_data.LivingAreaCode) {
      this.Form.controls['LivingAreaCode'].setValue(null, { emitEvent: false });
    }

    // 初始化居住地區域列表
    if (this.ori_data.LivingCityCode) {
      this.LivingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.LivingCityCode);
    }

    // 個案身分別-指定收案選單
    const CaseTypeValue = this.Form.get('CaseType')?.value;
    const CaseTypeRadioControl = this.Form.get('CaseTypeRadio');
    // if (CaseTypeValue === '1') {
    //   this.Form.get('CaseType').setValue('1');
    // }

    if (CaseTypeValue === '2') {
      CaseTypeRadioControl?.enable();
    } else {
      CaseTypeRadioControl?.disable();
      CaseTypeRadioControl?.setValue([]);
    }

    // 指定收案類別說明
    const CaseTypeRadioValue = this.Form.get('CaseTypeRadio')?.value;
    // const CaseSourceText3Control = this.Form.get('CaseSourceText3');
    const CaseSourceText4Control = this.Form.get('CaseSourceText4');
    const CaseSourceText6Control = this.Form.get('CaseSourceText6');
    const CaseSouce6TypeControl = this.Form.get('CaseSouce6Type');

    // if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('3')) {
    //   CaseSourceText3Control?.enable();
    // } else {
    //   CaseSourceText3Control?.disable();
    //   CaseSourceText3Control?.setValue('');
    // }
    if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('4')) {
      CaseSourceText4Control?.enable();
    } else {
      CaseSourceText4Control?.disable();
      CaseSourceText4Control?.setValue('');
    }
    if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('6')) {
      CaseSourceText6Control?.enable();
      CaseSouce6TypeControl?.enable();
    } else {
      CaseSourceText6Control?.disable();
      CaseSourceText6Control?.setValue('');
      CaseSouce6TypeControl?.disable();
      CaseSouce6TypeControl?.setValue(null);
    }

    // 停用身分類別區塊欄位(擺最後)
    if (user.ProcessUnit === '2') {
      if (this.mode === 'edit') {
        this.Form.get('CaseType')?.disable();
        this.Form.get('CaseTypeRadio')?.disable();
        this.Form.get('CaseSouce6Type')?.disable();
        // this.Form.get('CaseSourceText3')?.disable();
        this.Form.get('CaseSourceText6')?.disable();
        this.Form.get('Summary')?.disable();
      }
    }
  }
  //#endregion

  //#region 獲取資料功能
  async get_data() {
    const CaseID = this.ChildCaseData.CaseID;

    if (!CaseID) {
      return Promise.resolve({}); // 直接回傳空物件
    }

    return new Promise((resolve, reject) => {
      this.childCaseService.getCaseInfo(CaseID).subscribe({
        next: (response: any) => {
          if (response) {
            resolve(response);
          } else {
            resolve({});
          }
        },
        error: (error: any) => {
          reject(error);
        }
      });
    });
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
          } else if (code_id === 'CASE_SOURCE') {
            this.CASE_SOURCE_list = list.filter((item: any) => item.name === '指定收案');
            this.CASE_SOURCE_list = this.CASE_SOURCE_list.filter((item: any) => item.value !== '3'); // 3.中央指定(廢除)
          } else if (code_id === 'SOCIAL_SAFETY') {
            this.SOCIAL_SAFETY_list = list;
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
  async onAcceptCase(reSendReveiw: string) {
    const formValues = this.Form.getRawValue();
    const user = this.user_obj;

    this.loadingService.OpenLoading();

    // 檢查年齡是否超過3歲
    if (formValues.BirthDay) {
      const birthDate = dayjs(formValues.BirthDay);
      const today = dayjs();
      const age = today.diff(birthDate, 'year');
      if (age > 3 || (age === 3 && today.isAfter(birthDate.add(3, 'year')))) {
        await this.sweetAlertService.showError('幼兒已超過3歲不可收案');
        this.loadingService.CloseLoading();
        return;
      }
    }

    //#region
    // 身分證檢查
    // const childIdno = this.Form.get('ChildIdno');
    // const contactIdno = this.Form.get('ContactIdno');
    // const motherIdno = this.Form.get('MotherIdno');
    // const fatherIdno = this.Form.get('FatherIdno');
    // let errorMsg = '';

    // if (childIdno.value && childIdno.hasError('invalidIdNumber')) {
    //   errorMsg += '幼兒身分證字號格式錯誤<br>';
    // }

    // if (contactIdno.value && contactIdno.hasError('invalidIdNumber')) {
    //   errorMsg += '聯絡人身分證字號格式錯誤<br>';
    // }

    // if (motherIdno.value && motherIdno.hasError('invalidIdNumber')) {
    //   errorMsg += '母親身分證字號格式錯誤<br>';
    // }

    // if (fatherIdno.value && fatherIdno.hasError('invalidIdNumber')) {
    //   errorMsg += '父親身分證字號格式錯誤<br>';
    // }

    // if (errorMsg) {
    //   await this.sweetAlertService.showError(errorMsg);
    //   return;
    // }
    //#endregion

    // 表單驗證失敗則跳出
    if (!this.Form.valid) {
      const invalidFields = Object.keys(this.Form.controls)
        .filter(key => {
          const control = this.Form.controls[key];
          this.loadingService.CloseLoading();
          return control.enabled && control.hasError('required');
        });

      const fieldNames: { [key: string]: string } = {
        KidsName: '幼兒姓名',
        ChildIdno: '幼兒身分證',
        ChildSex: '幼兒性別',
        parity: '是否為多胞胎',
        parity_num: '同胎次序',
        BirthDay: '出生日期',
        getCaseDate: '收案日期',
        ContactName: '聯絡人姓名',
        ContactIdno: '聯絡人身分證字號',
        Relation: '關係',
        RelationOther: '關係(說明)',
        ReferralFile: '通知函(新生兒轉介卡)',
        ContactTel: '聯絡電話',
        LivingCityCode: '居住縣市',
        LivingAreaCode: '居住區域',
        LivingAdressZip: '郵政區號',
        LivingAdress: '詳細地址',
        FatherName: '父親姓名',
        FatherIdno: '父親身分證字號',
        FDirections: '無法取得父親資料原因',
        MotherName: '母親姓名',
        MotherIdno: '母親身分證字號',
        MDirections: '無法取得母親資料原因',
        TransMedicalInstitutionCode: '轉介院所醫事機構代碼',
        TransDoctorName: '轉介院所醫師姓名',
        CaseType: '個案身分別',
        CaseTypeRadio: '指定收案類別',
        // CaseSourceText3: '其他中央主管機關指定收案(請說明)',
        CaseSourceText4: '地方衛生局指定收案(請說明)',
        CaseSourceText6: '社會安全網(請說明)',
        Summary: '幼兒醫療史或健康相關說明',
        Review: '行政審查結果',
        IsReviewSend: '寄送通知信',
        ReviewChk1: '通知函(新生兒轉介卡)未上傳/上傳有誤',
        ReviewChk2: '基本資料誤植(身分證/生日/其他)',
        ReviewChk2OtherText: '基本資料誤植(身分證/生日/其他)說明',
        ReviewChkOther: '其他',
        ReviewChkOtherText: '其他說明'
      };

      const missingFields = invalidFields.map(key => fieldNames[key] || key);
      await this.sweetAlertService.showError(`請填寫以下欄位：<br>${missingFields.join('、')}`);
      this.loadingService.CloseLoading();
      return;
    }

    try {
      const data: any = {
        // FormsHead Data
        CaseID: this.ori_data.CaseID,
        Types: formValues.CaseType,
        Name: formValues.KidsName,
        BirthDay: formValues.BirthDay,
        City: formValues.LivingCityCode,
        Country: formValues.LivingAreaCode,
        ZipCode: formValues.LivingAdressZip,
        Address: formValues.LivingAdress,
        ContactName: formValues.ContactName,
        ContactTel: formValues.ContactTel,
        ContactTypes: formValues.Relation,
        ContactDirections: formValues.RelationOther,
        NoId: !!formValues.noChildIdno,
        ScCode: formValues.ChildIdno,
        ModifyDate: new Date(),
        ModifyUserID: user.account_id,
        ModifyUserName: user.username,
        GetCaseDate: formValues.getCaseDate,
        GuardianScCode: formValues.ContactIdno,
        Review: formValues.Review,
        ReviewChk1: !!formValues.ReviewChk1,
        ReviewChk2: !!formValues.ReviewChk2,
        ReviewChkOther: formValues.ReviewChkOther,
        ReviewChk2OtherText: formValues.ReviewChk2OtherText,
        ReviewChkOtherText: formValues.ReviewChkOtherText,
        Sex: formValues.ChildSex,
        noMotherIdno: !!formValues.noMotherIdno,
        noFatherIdno: !!formValues.noFatherIdno,
        isFDataSource: !!formValues.isFDataSource,
        FatherName: formValues.FatherName,
        FatherScCode: formValues.FatherIdno,
        FDirections: formValues.FDirections,
        isMDataSource: !!formValues.isMDataSource,
        MotherName: formValues.MotherName,
        MotherScCode: formValues.MotherIdno,
        MDirections: formValues.MDirections,
        MultipleBirths: String(formValues.parity),
        Fetus: String(formValues.parity_num),
        IsAccept: !!formValues.IsAccept,
        TransMedicalInstitutionCode: formValues.TransMedicalInstitutionCode,
        TransDoctorName: formValues.TransDoctorName,
        Types_Sub: formValues.CaseTypeRadio,
        TypeSub6Group: formValues.CaseSouce6Type,
        // Child Data
        CaseSourceText3: formValues.CaseSourceText3,
        CaseSourceText4: formValues.CaseSourceText4,
        CaseSourceText6: formValues.CaseSourceText6,
        Summary: formValues.Summary,
        // Module_File & Module_Image Data
        WebControlID: 'FormHead',
        // 媒合狀態變更
        mode: this.mode,
      }

      // 行政審查重新送審
      if (reSendReveiw === '1') {
        data.Review = '4';
      }

      // 清除不同意資料
      if (formValues.Review === '2') {
        data.ReviewChk1 = false,
          data.ReviewChk2 = false,
          data.ReviewChkOtherText = '',
          data.ReviewChk2OtherText = ''
      }

      // 存入通知函檔案
      if (this.ReferralPrefile && this.ReferralPrefile.length > 0) {
        const filedata = this.ReferralPrefile[0];
        const fileResponse = await firstValueFrom(this.commonApiService.uploadReferralFile(filedata));

        // 處理檔案上傳回傳訊息
        if (fileResponse.success) {
          data.RefFileName = fileResponse.fileName;
          data.RefDescription = this.refDescription;
          data.RefSort = 0;
          data.oldRefFileID = this.refFileID;

          // 移除舊檔
          const oldFileName = this.Form.get('ReferralFileName')?.value
          if (oldFileName) {
            await firstValueFrom(this.commonApiService.deleteReferralFile(oldFileName));
          }
        }
      } else {
        // 存入線上簽名檔
        if (this.signatureUrl) {
          // 上傳新簽名
          const response = await firstValueFrom(this.commonApiService.uploadSignature(this.signatureUrl));

          // 處理檔案上傳回傳訊息
          if (response.success) {
            data.SigFileName = response.fileName;
            data.SigDescription = this.sigDescription;
            data.SigSort = 0;
            data.oldSigFileID = this.sigFileID

            // 移除舊檔
            if (this.sigFileName) {
              await firstValueFrom(this.commonApiService.deleteSignature(this.sigFileName));
            }
          }

          // 產出有簽名檔的同意書
          const fileName = await this.downloadAgreementPdf(data);

          if (fileName) {
            data.RefFileName = fileName;
            data.RefDescription = this.refDescription;
            data.RefSort = 0;
            data.oldRefFileID = this.refFileID;

            // 移除舊檔
            const oldFileName = this.Form.get('ReferralFileName')?.value
            if (oldFileName) {
              await firstValueFrom(this.commonApiService.deleteReferralFile(oldFileName));
            }
          }
        }
      }

      if (this.mode !== 'edit') {
        data.CreateUserID = user?.account_id;
        data.CreateDate = new Date();
        data.CreateUserName = user.username;;
        if (this.user_obj.role_type === '7') {
          data.OwnerID = this.dbdoctor.docAccountId;
          data.MID = this.dbdoctor.docOrganSno;
        } else {
          data.OwnerID = user?.account_id;
          data.MID = user?.unit_id;
        }
      }

      if (this.mode === 'accept') {
        data.Sno = this.ori_data.Sno;
        data.CaseAcceptListId = this.ori_data.CaseAcceptListId;
      }

      // ✅ 呼叫 API 傳送到後端
      const requestDataArray = [data]; // 如果有多筆可以調整為多筆
      await firstValueFrom(this.childCaseService.updateCaseInfo(requestDataArray));

      await this.sweetAlertService.showSuccess('資料儲存成功');
      this.back()
    } catch (error) {
      console.error('檔案上傳或資料儲存失敗:', error);
      await this.sweetAlertService.showError('檔案上傳或資料儲存失敗');
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  async downloadAgreementPdf(Casedata: any): Promise<string> {
    const formData = this.Form.getRawValue();
    const user = this.user_obj;

    const fullAddress = this.buildFullAddressSimple(
      formData.LivingCityCode,
      formData.LivingAreaCode,
      formData.LivingAdress
    );

    const TransOrganCode = formData.TransMedicalInstitutionCode;
    let TransOrganName;
    let TransOrganTel;
    if (TransOrganCode) {
      const organdataArr: any[] = await firstValueFrom(
        this.commonApiService.get_organname_by_organcode({ OrganCode: TransOrganCode })
      );
      TransOrganName = organdataArr[0].OrganName;
      TransOrganTel = organdataArr[0].OrganTel;
    }

    const Age = this.toYMDInTaipei(formData.BirthDay);

    const data: any = {
      KidsName: formData.KidsName,
      ChildIdno: formData.ChildIdno,
      ChildSex: formData.ChildSex === '1' ? '男' : formData.ChildSex === '2' ? '女' : '',
      ContactName: formData.ContactName,
      ContactIdno: formData.ContactIdno,
      FatherName: formData.FatherName,
      FatherIdno: formData.FatherIdno,
      FDirections: formData.FDirections,
      MotherName: formData.MotherName,
      MotherIdno: formData.MotherIdno,
      MDirections: formData.MDirections,
      getCaseDate: formData.getCaseDate ? new Date(formData.getCaseDate).toISOString().slice(0, 10) : '',
      ContactTel: formData.ContactTel,
      parity: formData.parity,
      parity_num: formData.parity_num,
      Relation: formData.Relation,
      RelationOther1: formData.Relation === '4' ? formData.RelationOther : '',
      RelationOther2: (formData.Relation === '5' || formData.Relation === '6') ? formData.RelationOther : '',
      isMDataSource1: formData.isMDataSource ? '1' : '',
      isMDataSource2: formData.isMDataSource ? '1' : '',
      isFDataSource1: formData.isFDataSource ? '1' : '',
      isFDataSource2: formData.isFDataSource ? '1' : '',
      Year: Age.year,
      Month: Age.month,
      Day: Age.day,
      Address: fullAddress,
      Doctor: formData.TransDoctorName ? formData.TransDoctorName : user.username,
      OrganName: TransOrganName ? TransOrganName : user.userHospsName,
      OrganTel: TransOrganTel ? TransOrganTel : user.OrganTel,
      SigFileName: Casedata.SigFileName ? Casedata.SigFileName : this.sigFileName,
    };

    // 呼叫後端產生 PDF，取得檔名
    const fileName: string = await firstValueFrom(
      this.http.post('/admin/api/kids-case-base/generateAgreementPdf', data, { responseType: 'text' })
    );

    // 回傳檔名
    return fileName;
  }

  async onDelete(): Promise<void> {
    const CaseID = this.ChildCaseData.CaseID;

    const confirm = await this.sweetAlertService.showConfirm(
      '刪除確認',
      '是否確定刪除此筆個案資料？'
    );

    if (!confirm.isConfirmed) return;

    try {
      const data_import = {
        CaseID: CaseID,
        ModifyUserID: this.user_obj.account_id,
        ModifyDate: new Date(),
        ModifyUserName: this.user_obj.username
      };

      const result = await firstValueFrom(this.childCaseService.deleteCaseData(data_import));

      if (result === true) {
        await this.sweetAlertService.showSuccess('資料刪除成功');
        this.back();
      } else {
        await this.sweetAlertService.showError('刪除失敗，請稍後再試');
      }
    } catch (error) {
      console.error('刪除資料時發生錯誤:', error);
      await this.sweetAlertService.showError('刪除資料失敗，請稍後再試');
    }
  }

  back() {
    const path = this.ChildCaseData?.httpPath

    // 清除Storge資料
    this.childCaseService.clearChildCaseInfo()

    // 清空暫存資料
    this.ori_data = [];

    if (path) {
      this.router.navigateByUrl(path);
    } else {
      this.router.navigateByUrl('/childCaseManagement');
    }

  }

  async openSignaturePad() {
    const dialogRef = this.dialog.open(SignaturePadDialogComponent, {
      width: '600px',
      height: '350px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(async (result: string | null) => {

      if (result) {
        this.signatureUrl = result;
      }
    });
  }

  ReferralPrefile: any;
  onFileChange(e: any) {
    const is_type = e.target.files[0].type;

    if (!['application/pdf', 'image/png', 'image/jpg', 'image/jpeg', 'image/gif', 'image/bmp'].includes(is_type)) {
      this.sweetAlertService.showAlert('error', '失敗', '不支援的格式類型');
      return;
    }

    if (e.target.files.length > 0) {
      this.ReferralPrefile = e.target.files;
      this.tempReferralName = this.ReferralPrefile[0].name;
    }
  }

  getFilePath(fileName: string | null | undefined): string {
    if (!fileName || fileName.trim() === '') {
      return ''; // 或者返回預設路徑
    }

    const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.bmp'];
    const lastDotIndex = fileName.lastIndexOf('.');

    // 如果沒有找到 "." 或檔名結構不合預期，直接返回預設路徑
    if (lastDotIndex === -1) {
      console.warn('File has no extension:', fileName);
      return `/admin/uploads/referralcard/File/${fileName}`;
    }

    const fileExtension = fileName.slice(lastDotIndex).toLowerCase();

    if (imageExtensions.includes(fileExtension)) {
      return `/admin/uploads/referralcard/Image/${fileName}`;
    }

    // 預設為 PDF 的路徑
    return `/admin/uploads/referralcard/File/${fileName}`;
  }

  filesDownload(id: string) {
    const files = [
      {
        id: 1,
        downloadUrl: `./assets/file/家長同意書_112.pdf`
      },
      {
        id: 2,
        downloadUrl: `./assets/file/家長同意書_112_Eng.pdf`
      },
      // ... 更多數據項目
    ];

    const file = files.find(f => f.id === Number(id));
    if (file) {
      window.open(file.downloadUrl, '_blank'); // 用新分頁開啟 PDF
    }
  }

  showReviewButton(): boolean {
    // 檢查 Review 欄位是否為 '3'
    const isReview3 = this.Form.get('Review').value === '3';
    // 檢查 roleType 是否為 '5'、'6' 或 '7'
    const isRoleValid = ['5', '6', '7'].includes(this.roleType);
    // 兩個條件都要同時成立才回傳 true
    return isReview3 && isRoleValid;
  }
  //#endregion

  //#region 其他功能
  toYMDInTaipei(iso: string) {
    const d = dayjs.utc(iso).tz('Asia/Taipei');
    return {
      year: d.year(),
      month: d.month() + 1, // month() 從 0 開始
      day: d.date()
    };
  }

  buildFullAddressSimple(
    cityCode: string,
    areaCode: string,
    address: string,
  ): string {
    const city = this.cityAreaA.find(c => c.areaCode === cityCode)?.areaName || '';
    const area = this.cityAreaB.find(a => a.areaCode === areaCode)?.areaName || '';
    // 若 city / area 找不到可視需求決定是否保留原代碼或留空
    return `${city}${area}${address || ''}`;
  }

  // 同居住地址 Checkbox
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
    const selectedValues = this.Form?.get('CaseTypeRadio')?.value;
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

  tabSwitch() {
    if (this.roleType === '1' || this.roleType === '2') {
      this.searchMode = 'A'; // 管理中心(醫事司、管理中心)
    } else if (this.roleType === '3' || this.roleType === '4') {
      this.searchMode = 'A'; // 衛生局(衛生局主管、衛生局個管)
    } else if (this.roleType === '5' || this.roleType === '6' || this.roleType === '7') {
      this.searchMode = 'B'; // 醫療院所(醫師、醫師個管)
    }
  }
  //#endregion


}
