import { ChildCaseService } from './../../../providers/services/child-case.service';
import { AccountService } from '../../../providers/services/account.service'
import { Component, OnInit } from '@angular/core';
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
import dayjs from 'dayjs';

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
  signatureDataUrl: string | null = null;
  signatureFileName: string = '';
  uploadedFileName: string = '';

  LivingCityCode: string = '';
  LivingAreaCode: string = '';

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  LivingAreaCode_list: any = [];

  RelationType_list = [];
  CASE_SOURCE_list: { value: string; sub: string; name: string }[] = [];
  SOCIAL_SAFETY_list = [];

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
    private dialog: MatDialog
  ) { }

  //#region 初始化
  async ngOnInit(): Promise<void> {
    this.route.queryParams.subscribe(params => {
      this.mode = params['mode'] || 'edit'; // 預設為 edit
    });

    this.user_obj = this.authService.get_usr_obj();
    this.roleType = this.user_obj.role_type;
    this.ChildCaseData = this.childCaseService.getChildCaseInfo();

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
    KidsName: [{ value: '', disabled: false }, Validators.required], // 幼兒姓名
    ChildIdno: [{ value: '', disabled: false }, [Validators.required]], // 幼兒身分證
    // ChildIdno: [{ value: '', disabled: false }, [Validators.required, IdNumberValidator()]], // 幼兒身分證
    noChildIdno: [{ value: false, disabled: false }], // 沒有幼兒身分證
    ChildSex: [{ value: '', disabled: false }, Validators.required], // 幼兒性別
    parity: [{ value: '', disabled: false }, Validators.required], // 是否為多胞胎
    parity_num: [{ value: 0, disabled: false }, Validators.required], // 同胎次序
    BirthDay: [{ value: '', disabled: false }, Validators.required], // 出生日期
    getCaseDate: [{ value: '', disabled: false }, Validators.required], // 收案日期
    ContactName: [{ value: '', disabled: false }, Validators.required], // 聯絡人姓名
    ContactIdno: [{ value: '', disabled: false }, Validators.required], // 聯絡人身分證字號
    // ContactIdno: [{ value: '', disabled: false }, [Validators.required, IdNumberValidator()]], // 聯絡人身分證字號
    Relation: [{ value: null, disabled: false }, Validators.required], // 關係
    RelationOther: [{ value: '', disabled: true }], // 關係(說明)
    SingleFile: [{ value: null, disabled: false }, Validators.required], // 通知函(新生兒轉介卡)
    ContactTel: [{ value: '', disabled: false }, Validators.required], // 聯絡電話
    LivingCityCode: [{ value: null, disabled: false }, Validators.required], // 居住縣市
    LivingAreaCode: [{ value: null, disabled: false }, Validators.required], // 居住區域
    LivingAdressZip: [{ value: '', disabled: false }, Validators.required], // 郵政區號
    LivingAdress: [{ value: '', disabled: false }, Validators.required], // 詳細地址
    FDataSource: [{ value: false, disabled: false }], // 同聯絡人資料(父親)
    noFatherIdno: [{ value: false, disabled: false }], // 暫無父親身分證
    FatherName: [{ value: '', disabled: false }], // 父親姓名
    FatherIdno: [{ value: '', disabled: false }, [Validators.required]], // 父親身分證字號
    // FatherIdno: [{ value: '', disabled: false }, [Validators.required, IdNumberValidator()]], // 父親身分證字號
    FDirections: [{ value: '', disabled: true }], // 無法取得父親資料原因
    MDataSource: [{ value: false, disabled: false }], // 同聯絡人資料(母親)
    noMotherIdno: [{ value: false, disabled: false }], // 暫無母親身分證
    MotherName: [{ value: '', disabled: false }], // 母親姓名
    MotherIdno: [{ value: '', disabled: false }, [Validators.required]], // 母親身分證字號
    // MotherIdno: [{ value: '', disabled: false }, [Validators.required, IdNumberValidator()]], // 母親身分證字號
    MDirections: [{ value: '', disabled: true }], // 無法取得母親資料原因
    TransMedicalInstitutionCode: [{ value: '', disabled: false }], // 轉介院所醫事機構代碼
    TransDoctorName: [{ value: '', disabled: false }], // 轉介院所醫師姓名
    SignatureFile: [{ value: '', disabled: false }],
    CaseType: [{ value: '', disabled: false }, Validators.required], // 個案身分別
    CaseTypeRadio: [{ value: [], disabled: true }], // 指定收案類別
    CaseSouce6Type: [{ value: null, disabled: true }], // 社會安全網類型
    // CaseSouce3text: [{ value: '', disabled: true }], // 其他中央主管機關指定收案(請說明)
    CaseSouce4text: [{ value: '', disabled: true }], // 地方衛生局指定收案(請說明
    CaseSouce6text: [{ value: '', disabled: true }], // 社會安全網(請說明)
    Summary: [{ value: '', disabled: false }], // 幼兒醫療史或健康相關說明

    // 以下衛生局才顯示
    Review: [{ value: '', disabled: false }], // 行政審查結果
    IsReviewSend: [{ value: '', disabled: false }], // 寄送通知信
    ReviewChk1: [{ value: '', disabled: false }], // 通知函(新生兒轉介卡)未上傳/上傳有誤
    ReviewChk2: [{ value: '', disabled: false }], // 基本資料誤植(身分證/生日/其他)
    ReviewChk2OtherText: [{ value: '', disabled: true }], // 基本資料誤植(身分證/生日/其他)說明
    ReviewChkOther: [{ value: '', disabled: false }], // 其他
    ReviewChkOtherText: [{ value: '', disabled: true }], // 其他說明

    CreateUserName: [{ value: '', disabled: true }], // 建立人員
    CreateDT: [{ value: '', disabled: true }], // 建立時間
    ModifyUserName: [{ value: '', disabled: true }], // 最後異動人員
    ModifyDT: [{ value: '', disabled: true }], // 最後異動時間
  });

  async form_item_init() {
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

    // 單獨將通知函檔名帶入uploadedFileName
    this.uploadedFileName = this.Form.get('SingleFile')?.value || '';

    // 若有簽名檔，初始化預覽路徑
    const signatureFile = this.Form.get('SignatureFile')?.value;
    if (signatureFile) {
      this.signatureFileName = signatureFile;
      this.signatureDataUrl = `/admin/uploads/signature/${signatureFile}`;
    } else {
      this.signatureFileName = '';
      this.signatureDataUrl = null;
    }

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
    if (CaseTypeValue === '2') {
      CaseTypeRadioControl?.enable();
    } else {
      CaseTypeRadioControl?.disable();
      CaseTypeRadioControl?.setValue([]);
    }

    // 指定收案類別說明
    const CaseTypeRadioValue = this.Form.get('CaseTypeRadio')?.value;
    // const CaseSouce3textControl = this.Form.get('CaseSouce3text');
    const CaseSouce4textControl = this.Form.get('CaseSouce4text');
    const CaseSouce6textControl = this.Form.get('CaseSouce6text');
    const CaseSouce6TypeControl = this.Form.get('CaseSouce6Type');

    // if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('3')) {
    //   CaseSouce3textControl?.enable();
    // } else {
    //   CaseSouce3textControl?.disable();
    //   CaseSouce3textControl?.setValue('');
    // }
    if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('4')) {
      CaseSouce4textControl?.enable();
    } else {
      CaseSouce4textControl?.disable();
      CaseSouce4textControl?.setValue('');
    }
    if (Array.isArray(CaseTypeRadioValue) && CaseTypeRadioValue.includes('6')) {
      CaseSouce6textControl?.enable();
      CaseSouce6TypeControl?.enable();
    } else {
      CaseSouce6textControl?.disable();
      CaseSouce6textControl?.setValue('');
      CaseSouce6TypeControl?.disable();
      CaseSouce6TypeControl?.setValue(null);
    }
  }

  form_change() {
    let OrganRole: string;

    if (this.mode === 'add') {
      OrganRole = this.Form.get('OrganRole')?.value;
    } else {
      OrganRole = this.ori_data?.OrganRole;
    }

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
      // const CaseSouce3textControl = this.Form.get('CaseSouce3text');
      const CaseSouce4textControl = this.Form.get('CaseSouce4text');
      const CaseSouce6textControl = this.Form.get('CaseSouce6text');
      const CaseSouce6TypeControl = this.Form.get('CaseSouce6Type');

      if (Array.isArray(value) && value.includes('4')) {
        CaseSouce4textControl?.enable();
        CaseSouce4textControl.setValidators(Validators.required);
      } else {
        CaseSouce4textControl?.disable();
        CaseSouce4textControl?.setValue('');
      }
      CaseSouce4textControl?.updateValueAndValidity();

      if (Array.isArray(value) && value.includes('6')) {
        CaseSouce6textControl?.enable();
        CaseSouce6textControl.setValidators(Validators.required);
        CaseSouce6TypeControl?.enable();
      } else {
        CaseSouce6textControl?.disable();
        CaseSouce6textControl?.setValue('');
        CaseSouce6TypeControl?.disable();
        CaseSouce6TypeControl?.setValue(null);
      }
      CaseSouce6textControl?.updateValueAndValidity();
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
    this.Form.get('FDataSource').valueChanges.subscribe((checked: any) => {
      if (checked) {
        this.Form.controls['FatherName'].setValue(this.Form.controls['ContactName'].value);
        this.Form.controls['FatherIdno'].setValue(this.Form.controls['ContactIdno'].value);
      } else {
        this.Form.controls['FatherName'].setValue('');
        this.Form.controls['FatherIdno'].setValue('');
      }
    });

    // 監聽 MDataSource
    this.Form.get('MDataSource').valueChanges.subscribe((checked: any) => {
      if (checked) {
        this.Form.controls['MotherName'].setValue(this.Form.controls['ContactName'].value);
        this.Form.controls['MotherIdno'].setValue(this.Form.controls['ContactIdno'].value);
      } else {
        this.Form.controls['MotherName'].setValue('');
        this.Form.controls['MotherIdno'].setValue('');
      }
    });
  }
  //#endregion

  //#region 獲取資料功能
  async get_data() {
    const CaseID = this.ChildCaseData.CaseID;

    if (!CaseID) {
      return Promise.resolve({}); // 直接回傳空物件
    }

    const data_import = {
      CaseID,
    };

    return new Promise((resolve, reject) => {
      this.childCaseService.searchCaseData(data_import).subscribe({
        next: (response: any) => {
          if (response && response.length > 0) {
            // 將陣列第一筆轉成物件回傳
            const obj = { ...response[0] };
            resolve(obj);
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
  // async onAcceptCase() {
  //   const formValues = this.Form.getRawValue();
  //   // const requestData = { ...formValues };
  //   let modeName = '更新';

  //   const user = this.user_obj;

  //   // 轉換日期格式
  //   // if (formValues.BirthDay) {
  //   //   formValues.BirthDay = dayjs(formValues.BirthDay).format('YYYY-MM-DD');
  //   // }
  //   // if (formValues.getCaseDate) {
  //   //   formValues.getCaseDate = dayjs(formValues.getCaseDate).format('YYYY-MM-DD');
  //   // }

  //   // 檢查年齡是否超過3歲
  //   if (formValues.BirthDay) {
  //     const birthDate = dayjs(formValues.BirthDay);
  //     const today = dayjs();
  //     const age = today.diff(birthDate, 'year');
  //     if (age > 3 || (age === 3 && today.isAfter(birthDate.add(3, 'year')))) {
  //       await this.sweetAlertService.showError('幼兒已超過3歲不可收案');
  //       return;
  //     }
  //   }

  //   // 表單驗證失敗則跳出
  //   if (!this.Form.valid) {
  //     const invalidFields = Object.keys(this.Form.controls)
  //       .filter(key => {
  //         const control = this.Form.controls[key];
  //         return control.enabled && control.hasError('required');
  //       });

  //     const fieldNames: { [key: string]: string } = {
  //       KidsName: '幼兒姓名',
  //       ChildIdno: '幼兒身分證',
  //       ChildSex: '幼兒性別',
  //       parity: '是否為多胞胎',
  //       parity_num: '同胎次序',
  //       BirthDay: '出生日期',
  //       getCaseDate: '收案日期',
  //       ContactName: '聯絡人姓名',
  //       ContactIdno: '聯絡人身分證字號',
  //       Relation: '關係',
  //       RelationOther: '關係(說明)',
  //       SingleFile: '通知函(新生兒轉介卡)',
  //       ContactTel: '聯絡電話',
  //       LivingCityCode: '居住縣市',
  //       LivingAreaCode: '居住區域',
  //       LivingAdressZip: '郵政區號',
  //       LivingAdress: '詳細地址',
  //       FatherName: '父親姓名',
  //       FatherIdno: '父親身分證字號',
  //       FDirections: '無法取得父親資料原因',
  //       MotherName: '母親姓名',
  //       MotherIdno: '母親身分證字號',
  //       MDirections: '無法取得母親資料原因',
  //       TransMedicalInstitutionCode: '轉介院所醫事機構代碼',
  //       TransDoctorName: '轉介院所醫師姓名',
  //       CaseType: '個案身分別',
  //       CaseTypeRadio: '指定收案類別',
  //       // CaseSouce3text: '其他中央主管機關指定收案(請說明)',
  //       CaseSouce4text: '地方衛生局指定收案(請說明)',
  //       CaseSouce6text: '社會安全網(請說明)',
  //       Summary: '幼兒醫療史或健康相關說明',
  //       Review: '行政審查結果',
  //       IsReviewSend: '寄送通知信',
  //       ReviewChk1: '通知函(新生兒轉介卡)未上傳/上傳有誤',
  //       ReviewChk2: '基本資料誤植(身分證/生日/其他)',
  //       ReviewChk2OtherText: '基本資料誤植(身分證/生日/其他)說明',
  //       ReviewChkOther: '其他',
  //       ReviewChkOtherText: '其他說明'
  //     };

  //     const missingFields = invalidFields.map(key => fieldNames[key] || key);
  //     await this.sweetAlertService.showError(`請填寫以下欄位：<br>${missingFields.join('、')}`);
  //     return;
  //   }

  //   try {
  //     const data:any = {
  //       Types: formValues.CaseType,
  //       Name: formValues.KidsName,
  //       BirthDay: formValues.BirthDay,
  //       City: formValues.LivingCityCode,
  //       Country: formValues.LivingAreaCode,
  //       ZipCode: formValues.LivingAdressZip,
  //       Address: formValues.LivingAdress,
  //       ContactName: formValues.ContactName,
  //       ContactTel: formValues.ContactTel,
  //       ContactTypes: formValues.Relation,
  //       ContactDirections: formValues.RelationOther,
  //       NoId: formValues.noChildIdno,
  //       ScCode: formValues.ChildIdno,
  //       ModifyDate: new Date(),
  //       ModifyUserID: user.account_id,
  //       ModifyUserName: user.username,
  //       GetCaseDate: formValues.getCaseDate,
  //       GuardianScCode: formValues.ContactIdno,
  //       MID: formValues.OrganSno,
  //       Review: formValues.Review,
  //       ReviewChk1: formValues.ReviewChk1,
  //       ReviewChk2: formValues.ReviewChk2,
  //       ReviewChkOther: formValues.ReviewChkOther,
  //       ReviewChk2OtherText: formValues.ReviewChk2OtherText,
  //       ReviewChkOtherText: formValues.ReviewChkOtherText,
  //       Sex: formValues.ChildSex,
  //       FDataSource: formValues.FDataSource,
  //       FatherName: formValues.FatherName,
  //       FatherScCode: formValues.FatherIdno,
  //       FDirections: formValues.Fdirections,
  //       MDataSource: formValues.MDataSource,
  //       MotherName: formValues.MotherName,
  //       MotherScCode: formValues.MotherIdno,
  //       MDirections: formValues.Mdirections,
  //       MultipleBirths: formValues.parity,
  //       Fetus: formValues.parity_num,
  //       IsAccept: formValues.IsAccept,
  //       TransMedicalInstitutionCode: formValues.TransMedicalInstitutionCode,
  //       TransDoctorName: formValues.TransDoctorName,
  //       Types_Sub: formValues.CaseTypeRadio,
  //       TypeSub6Group: formValues.CaseSouce6Type,
  //     }

  //     if (this.mode === 'add') {
  //       data.CreateUserID = user?.account_id,
  //       data.CreateDate = new Date(),
  //       data.CreateUserName = user.username
  //     }


  //     // ✅ 呼叫 API 傳送到後端
  //     const requestDataArray = [data]; // 如果有多筆可以調整為多筆
  //     await firstValueFrom(this.childCaseService.updateCaseInfo(requestDataArray));


  //     await this.sweetAlertService.showSuccess('資料儲存成功');
  //     this.router.navigateByUrl('/childCaseManagement');
  //   } catch (error) {
  //     console.error('更新失敗', error);
  //     await this.sweetAlertService.showError('資料儲存失敗，請稍後再試');
  //   }
  // }

  async onAcceptCase() {
    const formValues = this.Form.getRawValue();
    // const requestData = { ...formValues };
    let modeName = '更新';

    const user = this.user_obj;

    // 轉換日期格式
    if (formValues.BirthDay) {
      formValues.BirthDay = dayjs(formValues.BirthDay).format('YYYY-MM-DD');
    }
    if (formValues.getCaseDate) {
      formValues.getCaseDate = dayjs(formValues.getCaseDate).format('YYYY-MM-DD');
    }

    // 檢查年齡是否超過3歲
    if (formValues.BirthDay) {
      const birthDate = dayjs(formValues.BirthDay);
      const today = dayjs();
      const age = today.diff(birthDate, 'year');
      if (age > 3 || (age === 3 && today.isAfter(birthDate.add(3, 'year')))) {
        await this.sweetAlertService.showError('幼兒已超過3歲不可收案');
        return;
      }
    }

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

    // 表單驗證失敗則跳出
    if (!this.Form.valid) {
      const invalidFields = Object.keys(this.Form.controls)
        .filter(key => {
          const control = this.Form.controls[key];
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
        SingleFile: '通知函(新生兒轉介卡)',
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
        // CaseSouce3text: '其他中央主管機關指定收案(請說明)',
        CaseSouce4text: '地方衛生局指定收案(請說明)',
        CaseSouce6text: '社會安全網(請說明)',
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
      return;
    }

    try {
      // ✅ 加入登入者資料
      formValues.ModifyUserName = this.user_obj?.username ?? '';
      formValues.ModifyDT = new Date();
      formValues.ModifyUserID = this.user_obj?.account_id ?? '';
      formValues.CaseID = this.ChildCaseData.CaseID ?? '';

      if (this.mode === 'add') {
        formValues.AcceptHospCode = this.user_obj?.userHospcode ?? '';
        formValues.AcceptHospsName = this.user_obj?.userHospsName ?? '';
        formValues.AcceptDocAccount = this.user_obj?.useraccount ?? '';
        formValues.AcceptDocName = this.user_obj?.username ?? '';
        formValues.AcceptHospCityCode = this.user_obj?.userCitycode ?? '';
        formValues.CreateUserName = this.user_obj?.username ?? '';
        formValues.CreateDT = new Date();
        formValues.CreateUserID = this.user_obj?.account_id ?? '';
        formValues.CaseID = '';
      }

      // ✅ 呼叫 API 傳送到後端
      const requestDataArray = [formValues]; // 如果有多筆可以調整為多筆
      await firstValueFrom(this.childCaseService.updateCaseInfo(requestDataArray));


      await this.sweetAlertService.showSuccess('資料儲存成功');
      this.router.navigateByUrl('/childCaseManagement');
    } catch (error) {
      console.error('更新失敗', error);
      await this.sweetAlertService.showError('資料儲存失敗，請稍後再試');
    }
  }

  async onDelete(): Promise<void> {
    const CaseID = this.ChildCaseData.CaseID;

    const confirm = await this.sweetAlertService.showConfirm(
      '刪除確認',
      '是否確定刪除此筆幼兒資料？此操作將一併刪除其所有相關表單資料，無法復原。'
    );

    if (!confirm.isConfirmed) return;

    try {
      const result = await firstValueFrom(this.childCaseService.deleteCaseData(CaseID));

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
    // 清空表單
    if (this.Form) {
      this.Form.reset();
    }

    // 清空暫存資料
    this.ori_data = null;
    this.ori_data_save = null;

    // 清除Storge資料
    this.childCaseService.clearChildCaseInfo();

    // 導航回 /organManagement
    this.router.navigateByUrl('/childCaseManagement');
  }

  async openSignaturePad() {
    const dialogRef = this.dialog.open(SignaturePadDialogComponent, {
      width: '600px',
      height: '350px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(async (result: string | null) => {
      if (result) {
        // 先刪除舊簽名檔
        if (this.signatureFileName) {
          await this.commonApiService.deleteSignature(this.signatureFileName).toPromise();
        }
        // 上傳新簽名
        const response = await this.commonApiService.uploadSignature(result).toPromise();
        this.signatureFileName = response.fileName; // 後端回傳檔名
        this.signatureDataUrl = `/admin/uploads/signature/${this.signatureFileName}`; // 預覽用路徑
        // 存到 Form
        this.Form.get('SignatureFile')?.setValue(this.signatureFileName);
      }
    });
  }

  async onFileChange(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      try {
        // 先刪除舊檔案
        if (this.uploadedFileName) {
          await this.commonApiService.deleteReferralFile(this.uploadedFileName).toPromise();
        }
        // 再上傳新檔案
        const response = await this.commonApiService.uploadReferralFile(file).toPromise();
        const savedFileName = response.fileName;
        this.uploadedFileName = savedFileName;
        this.Form.get('SingleFile')?.setValue(savedFileName);
      } catch (error) {
        this.uploadedFileName = '';
        this.sweetAlertService.showError('檔案上傳失敗，請確認檔案格式或稍後再試');
      }
    } else {
      this.uploadedFileName = '';
    }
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
  //#endregion

  //#region 其他功能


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
