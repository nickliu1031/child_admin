import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CityArea } from '../../../models/city-area.model';
import { AuthService } from '../auth/auth.service';
import { HttpClient } from '@angular/common/http';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingService } from '../../providers/services/loading.service';
import { finalize } from 'rxjs/operators';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { firstValueFrom } from 'rxjs';
import { CommonService } from '../../providers/services/common.service';

interface ProcessingUnit {
  value: string;
  name: string;
}

interface cities {
  value: string;
  name: string;
}

interface districts {
  value: string;
  name: string;
}

interface hospitals {
  value: string;
  name: string;
}

@Component({
  selector: 'app-parents-applycontent-Admin',
  templateUrl: './parents-applycontent-Admin.component.html',
  styleUrl: './parents-applycontent-Admin.component.scss',
})
export class ParentsApplycontentAdminComponent implements OnInit {
  Page_Param: any;
  ori_data: any;

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  contactRelation_list = [];
  Nationality_list = [];
  application_status_list = [];

  cities: cities[] = []; // 縣市資料
  districts: districts[] = []; // 區域資料
  hospitals: hospitals[] = []; // 醫院資料
  processingUnits: ProcessingUnit[] = []; // 處理單位選項
  showRejectionReason: boolean = false;

  editContactData = false;
  editReserveData = false;
  editMatchData = false;

  user_obj: any = {};


  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private parentApplyService: ParentApplyService,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private sweetAlertService: SweetAlertService,
    private commonService: CommonService,
  ) {

    let param: any = {};
    param = router.getCurrentNavigation()?.extras.state ?? {};
    this.Page_Param = param;
  }

  start = false;
  ori_data_save: any;


  async ngOnInit(): Promise<void> {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        this.start = true;
        this.loadingService.OpenLoading();

        // 初始化用戶資料
        this.user_obj = this.authService.get_usr_obj();

        // 先取得所有基礎資料
        await Promise.all([
          this.get_code_id('RELATION_TYPE'),
          this.get_code_id('ApplyJoinContact_Nationality'),
          this.get_code_id('CASE_ACCEPT_LIST_STATUS'),
          this.get_city_area_code()
        ]);

        // 取得表單資料
        this.ori_data = await this.get_data();
        this.ori_data_save = { ...this.ori_data };

        // 初始化表單
        await this.form_item_init();

        // 設定表單監聽
        this.form_change();


      } catch (error) {
        console.error('Error during initialization:', error);
      } finally {
        // **確保 loading 停止**
        this.loadingService.CloseLoading();
      }
    });
  }

  async initializeAllSelectLists() {
    // 初始化居住地區域列表
    if (this.ori_data.livingCityCode) {
      this.livingAreaCode_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === this.ori_data.livingCityCode
      );
    }

    // 初始化戶籍地區域列表
    if (this.ori_data.regCityCode) {
      this.regAreaCode_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === this.ori_data.regCityCode
      );
    }

    // 第一優先序
    if (this.ori_data.p1_hosp_city_area_a) {
      this.p1_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === this.ori_data.p1_hosp_city_area_a
      );

      if (this.ori_data.p1_hosp_city_area_b) {
        this.p1_hosp_code_list = await this.search_match_hosp_code(
          this.ori_data.p1_hosp_city_area_a,
          this.ori_data.p1_hosp_city_area_b
        );

        if (this.ori_data.p1_hosp_code) {
          this.p1_childDoc_list = await this.search_match_hosp_doc(this.ori_data.p1_hosp_code);
        }
      }
    }

    // 第二優先序
    if (this.ori_data.p2_hosp_city_area_a) {
      this.p2_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === this.ori_data.p2_hosp_city_area_a
      );

      if (this.ori_data.p2_hosp_city_area_b) {
        this.p2_hosp_code_list = await this.search_match_hosp_code(
          this.ori_data.p2_hosp_city_area_a,
          this.ori_data.p2_hosp_city_area_b
        );

        if (this.ori_data.p2_hosp_code) {
          this.p2_childDoc_list = await this.search_match_hosp_doc(this.ori_data.p2_hosp_code);
        }
      }
    }

    // 第三優先序
    if (this.ori_data.p3_hosp_city_area_a) {
      this.p3_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === this.ori_data.p3_hosp_city_area_a
      );

      if (this.ori_data.p3_hosp_city_area_b) {
        this.p3_hosp_code_list = await this.search_match_hosp_code(
          this.ori_data.p3_hosp_city_area_a,
          this.ori_data.p3_hosp_city_area_b
        );

        if (this.ori_data.p3_hosp_code) {
          this.p3_childDoc_list = await this.search_match_hosp_doc(this.ori_data.p3_hosp_code);
        }
      }
    }

    // 衛生局媒合
    if (this.ori_data.appli_hosp_city_area_a) {
      this.appli_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === this.ori_data.appli_hosp_city_area_a
      );

      if (this.ori_data.appli_hosp_city_area_b) {
        this.appli_hosp_code_list = await this.search_match_hosp_code(
          this.ori_data.appli_hosp_city_area_a,
          this.ori_data.appli_hosp_city_area_b
        );

        if (this.ori_data.appli_hosp_code) {
          this.appli_childDoc_list = await this.search_match_hosp_doc(this.ori_data.appli_hosp_code);
        }
      }
    }
  }

  async get_data() {
    const data_import: any = {
      ContacCaseNO: this.Page_Param.ContacCaseNO,
    };

    return new Promise((resolve, reject) => {
      this.parentApplyService.findbureauAdmin(data_import).subscribe(
        (response: any) => {
          if (response.object.length > 0) {
            resolve(response.object[0]);
          } else {
            resolve({});
          }
        },
        (error) => {
          reject(error)
        }
      );
    })
  }

  async form_item_init() {
    if (!this.ori_data) {
      console.warn('ori_data is not initialized yet');
      return;
    }

    const formFieldOrder = Object.keys(this.parentApplyForm.controls);
    const reorderedX: any = {};
    formFieldOrder.forEach((field) => {
      if (this.ori_data.hasOwnProperty(field)) {
        reorderedX[field] = this.ori_data[field];
      }
    });
    this.ori_data = reorderedX;

    // 第一步：先初始化所有選項列表（不設置表單值）
    if (this.ori_data.livingCityCode) {
      this.livingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.livingCityCode);
    }

    if (this.ori_data.regCityCode) {
      this.regAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.regCityCode);
    }

    // 初始化第一優先序選項
    if (this.ori_data.p1_hosp_city_area_a) {
      this.p1_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.p1_hosp_city_area_a);

      if (this.ori_data.p1_hosp_city_area_b) {
        this.p1_hosp_code_list = await this.search_match_hosp_code(this.ori_data.p1_hosp_city_area_a, this.ori_data.p1_hosp_city_area_b);

        if (this.ori_data.p1_hosp_code) {
          this.p1_childDoc_list = await this.search_match_hosp_doc(this.ori_data.p1_hosp_code);
        }
      }
    }

    // 初始化第二優先序選項
    if (this.ori_data.p2_hosp_city_area_a) {
      this.p2_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.p2_hosp_city_area_a);

      if (this.ori_data.p2_hosp_city_area_b) {
        this.p2_hosp_code_list = await this.search_match_hosp_code(this.ori_data.p2_hosp_city_area_a, this.ori_data.p2_hosp_city_area_b);

        if (this.ori_data.p2_hosp_code) {
          this.p2_childDoc_list = await this.search_match_hosp_doc(this.ori_data.p2_hosp_code);
        }
      }
    }

    // 初始化第三優先序選項
    if (this.ori_data.p3_hosp_city_area_a) {
      this.p3_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.p3_hosp_city_area_a);

      if (this.ori_data.p3_hosp_city_area_b) {
        this.p3_hosp_code_list = await this.search_match_hosp_code(this.ori_data.p3_hosp_city_area_a, this.ori_data.p3_hosp_city_area_b);

        if (this.ori_data.p3_hosp_code) {
          this.p3_childDoc_list = await this.search_match_hosp_doc(this.ori_data.p3_hosp_code);
        }
      }
    }

    // 初始化衛生局媒合選項
    if (this.ori_data.appli_hosp_city_area_a) {
      this.appli_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.appli_hosp_city_area_a);

      if (this.ori_data.appli_hosp_city_area_b) {
        this.appli_hosp_code_list = await this.search_match_hosp_code(this.ori_data.appli_hosp_city_area_a, this.ori_data.appli_hosp_city_area_b);

        if (this.ori_data.appli_hosp_code) {
          this.appli_childDoc_list = await this.search_match_hosp_doc(this.ori_data.appli_hosp_code);
        }
      }
    }

    // 第二步：所有選項列表都準備好後，再設置表單值
    for (const key of Object.keys(this.ori_data) as (keyof any)[]) {
      let item = this.ori_data[key];

      if (this.parentApplyForm.controls[key]) {
        this.parentApplyForm.controls[key].patchValue(item, { emitEvent: false });
      }
    }
  }

  form_change() {
    //#region 家長幼兒基本資料
    this.parentApplyForm.get('livingCityCode').valueChanges.subscribe((option: any) => {
      this.livingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    });
    this.parentApplyForm.get('regCityCode').valueChanges.subscribe((option: any) => {
      this.regAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    });
    //#endregion

    //#region 第一家預約院所資訊
    // 1. 監聽城市變更
    this.parentApplyForm.get('p1_hosp_city_area_a').valueChanges.subscribe(async (city: any) => {
      // 更新區域清單
      this.p1_hosp_city_area_b_list = this.cityAreaB.filter((option: any) => option.areaCode.slice(0, 2) === city);

      // 清空下游欄位
      this.parentApplyForm.controls['p1_hosp_city_area_b'].setValue('');
      this.parentApplyForm.controls['p1_hosp_code'].setValue('');
      this.parentApplyForm.controls['p1_childDoc'].setValue('');

      // 若已有區域選擇，查詢醫院
      const area = this.parentApplyForm.controls['p1_hosp_city_area_b'].value;
      if (city && area) {
        this.p1_hosp_code_list = await this.search_match_hosp_code(city, area);
      }
    });

    // 2. 監聽區域變更
    this.parentApplyForm.get('p1_hosp_city_area_b').valueChanges.subscribe(async (area: any) => {
      const city = this.parentApplyForm.controls['p1_hosp_city_area_a'].value;

      // 清空下游欄位
      this.parentApplyForm.controls['p1_hosp_code'].setValue('');
      this.parentApplyForm.controls['p1_childDoc'].setValue('');

      // 查詢醫院清單
      if (city && area) {
        this.p1_hosp_code_list = await this.search_match_hosp_code(city, area);
      }
    });

    // 3. 監聽醫院代碼變更
    this.parentApplyForm.get('p1_hosp_code')?.valueChanges.subscribe(async (code: string) => {
      if (code) {
        this.p1_childDoc_list = await this.search_match_hosp_doc(code);
      } else {
        this.p1_childDoc_list = [];
      }

      // 重設醫師欄位
      this.parentApplyForm.controls['p1_childDoc'].setValue('');

      // 設定醫院名稱
      const hosp = this.p1_hosp_code_list.find((h: any) => h.OrganCode === code);
      this.parentApplyForm.get('p1_hosp_Name')?.patchValue(hosp ? hosp.OrganName : '', { emitEvent: false });
    });

    // 4. 監聽醫師帳號變更
    this.parentApplyForm.get('p1_childDoc')?.valueChanges.subscribe((account: string) => {
      const doc = this.p1_childDoc_list.find((d: any) => d.account === account);
      this.parentApplyForm.get('p1_childDocName')?.patchValue(doc ? doc.doctorName : '', { emitEvent: false });
    });
    //#endregion

    //#region 第二家預約院所資訊
    // 1. 監聽城市變更
    this.parentApplyForm.get('p2_hosp_city_area_a').valueChanges.subscribe(async (city: any) => {
      // 更新區域清單
      this.p2_hosp_city_area_b_list = this.cityAreaB.filter((option: any) => option.areaCode.slice(0, 2) === city);

      // 清空下游欄位
      this.parentApplyForm.controls['p2_hosp_city_area_b'].setValue('');
      this.parentApplyForm.controls['p2_hosp_code'].setValue('');
      this.parentApplyForm.controls['p2_childDoc'].setValue('');

      // 若已有區域選擇，查詢醫院
      const area = this.parentApplyForm.controls['p2_hosp_city_area_b'].value;
      if (city && area) {
        this.p2_hosp_code_list = await this.search_match_hosp_code(city, area);
      }
    });

    // 2. 監聽區域變更
    this.parentApplyForm.get('p2_hosp_city_area_b').valueChanges.subscribe(async (area: any) => {
      const city = this.parentApplyForm.controls['p2_hosp_city_area_a'].value;

      // 清空下游欄位
      this.parentApplyForm.controls['p2_hosp_code'].setValue('');
      this.parentApplyForm.controls['p2_childDoc'].setValue('');

      // 查詢醫院清單
      if (city && area) {
        this.p2_hosp_code_list = await this.search_match_hosp_code(city, area);
      }
    });

    // 3. 監聽醫院代碼變更
    this.parentApplyForm.get('p2_hosp_code')?.valueChanges.subscribe(async (code: string) => {
      if (code) {
        this.p2_childDoc_list = await this.search_match_hosp_doc(code);
      } else {
        this.p2_childDoc_list = [];
      }

      // 重設醫師欄位
      this.parentApplyForm.controls['p2_childDoc'].setValue('');

      // 設定醫院名稱
      const hosp = this.p2_hosp_code_list.find((h: any) => h.OrganCode === code);
      this.parentApplyForm.get('p2_hosp_Name')?.patchValue(hosp ? hosp.OrganName : '', { emitEvent: false });
    });

    // 4. 監聽醫師帳號變更
    this.parentApplyForm.get('p2_childDoc')?.valueChanges.subscribe((account: string) => {
      const doc = this.p2_childDoc_list.find((d: any) => d.account === account);
      this.parentApplyForm.get('p2_childDocName')?.patchValue(doc ? doc.doctorName : '', { emitEvent: false });
    });
    //#endregion

    //#region 第三家預約院所資訊
    // 1. 監聽城市變更
    this.parentApplyForm.get('p3_hosp_city_area_a').valueChanges.subscribe(async (city: any) => {
      // 更新區域清單
      this.p3_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === city);

      // 重設下游欄位
      this.parentApplyForm.controls['p3_hosp_city_area_b'].setValue('');
      this.parentApplyForm.controls['p3_hosp_code'].setValue('');
      this.parentApplyForm.controls['p3_childDoc'].setValue('');

      // 若已有區域，查詢醫院
      const area = this.parentApplyForm.controls['p3_hosp_city_area_b'].value;
      if (city && area) {
        this.p3_hosp_code_list = await this.search_match_hosp_code(city, area);
      }
    });

    // 2. 監聽區域變更
    this.parentApplyForm.get('p3_hosp_city_area_b').valueChanges.subscribe(async (area: any) => {
      const city = this.parentApplyForm.controls['p3_hosp_city_area_a'].value;

      // 重設下游欄位
      this.parentApplyForm.controls['p3_hosp_code'].setValue('');
      this.parentApplyForm.controls['p3_childDoc'].setValue('');

      // 查詢醫院
      if (city && area) {
        this.p3_hosp_code_list = await this.search_match_hosp_code(city, area);
      }
    });

    // 3. 監聽醫院代碼變更
    this.parentApplyForm.get('p3_hosp_code')?.valueChanges.subscribe(async (code: string) => {
      // 查詢對應醫生列表
      if (code) {
        this.p3_childDoc_list = await this.search_match_hosp_doc(code);
      } else {
        this.p3_childDoc_list = [];
      }

      // 重設醫師欄位
      this.parentApplyForm.controls['p3_childDoc'].setValue('');

      // 設定醫院名稱
      const hosp = this.p3_hosp_code_list.find((h: any) => h.OrganCode === code);
      this.parentApplyForm.get('p3_hosp_Name')?.patchValue(hosp ? hosp.OrganName : '', { emitEvent: false });
    });

    // 4. 監聽醫師帳號變更
    this.parentApplyForm.get('p3_childDoc')?.valueChanges.subscribe((account: string) => {
      const doc = this.p3_childDoc_list.find((d: any) => d.account === account);
      this.parentApplyForm.get('p3_childDocName')?.patchValue(doc ? doc.doctorName : '', { emitEvent: false });
    });
    //#endregion

    //#region 衛生局代媒合院所資訊
    // 1. 監聽城市變更
    this.parentApplyForm.get('appli_hosp_city_area_a').valueChanges.subscribe(async (option: any) => {
      if (option) {
        // 更新區域選項
        this.appli_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) =>
          option1.areaCode.slice(0, 2) === option
        );

        const area = this.parentApplyForm.get('appli_hosp_city_area_b').value;
        if (area) {
          // 更新醫院選項
          this.appli_hosp_code_list = await this.search_match_hosp_code(option, area);
        }

        // 清空子醫師欄位
        this.parentApplyForm.controls['appli_childDoc'].setValue('');
        this.parentApplyForm.controls['appli_childDocName'].setValue('');
      }
    });

    // 2. 監聽區域變更
    this.parentApplyForm.get('appli_hosp_city_area_b').valueChanges.subscribe(async (option: any) => {
      if (option) {
        const city = this.parentApplyForm.get('appli_hosp_city_area_a').value;
        this.appli_hosp_code_list = await this.search_match_hosp_code(city, option);
      }

      // 清空子醫師欄位
      this.parentApplyForm.controls['appli_childDoc'].setValue('');
      this.parentApplyForm.controls['appli_childDocName'].setValue('');
    });

    // 3. 監聽醫院代碼變更
    this.parentApplyForm.get('appli_hosp_code')?.valueChanges.subscribe(async (selectedCode: any) => {
      if (selectedCode) {
        // 取得子醫師
        this.appli_childDoc_list = await this.search_match_hosp_doc(selectedCode);
      } else {
        this.appli_childDoc_list = [];
      }
      // 清空子醫師欄位
      this.parentApplyForm.controls['appli_childDoc'].setValue('');
      this.parentApplyForm.controls['appli_childDocName'].setValue('');

      // 設定醫院名稱
      const selectedHosp = this.appli_hosp_code_list.find((h: any) => h.OrganCode === selectedCode);
      this.parentApplyForm.get('appli_hosp_Name')?.patchValue(
        selectedHosp ? selectedHosp.OrganName : '', { emitEvent: false }
      );
    });

    // 4. 監聽醫師帳號變更
    this.parentApplyForm.get('appli_childDoc').valueChanges.subscribe((selectedAccount: any) => {
      if (selectedAccount) {
        const selectedDoctor = this.appli_childDoc_list.find((doc: any) => doc.account === selectedAccount);
        this.parentApplyForm.get('appli_childDocName')?.patchValue(selectedDoctor ? selectedDoctor.doctorName : '', { emitEvent: false });
      } else {
        this.parentApplyForm.get('appli_childDocName')?.patchValue('', { emitEvent: false });
      }
    });
    //#endregion
  }

  parentApplyForm: any = this.fb.group({
    ContacCaseNO: [{ value: '', disabled: true }, Validators.required], // 案件編號
    IsActive: [{ value: '', disabled: true }, Validators.required], // 案件狀態

    contactRelation: [{ value: '', disabled: true }, [Validators.required]], //聯絡人關係
    contactName: [{ value: '', disabled: true }, [Validators.required]], //聯絡人姓名
    contactIdno: [{ value: '', disabled: true }], //聯絡人身分證字號
    momNationality: [{ value: '0', disabled: true }, [Validators.required]], //媽媽身分證國籍
    momIdno: [{ value: '', disabled: true }, [Validators.required]], //媽媽身分證字號
    contactTel: [{ value: '', disabled: true }, [Validators.required]], //聯絡人手機
    contactEmail: [{ value: '', disabled: true }, [Validators.required]], //聯絡人信箱
    isborn: [{ value: true, disabled: true }, [Validators.required]], //是否出生
    KidNoCensus: [{ value: '', disabled: true }, [Validators.required]], //未完成戶籍登記

    childName: [{ value: '', disabled: true }, Validators.required], // 幼兒姓名
    ChildSex: [{ value: '1', disabled: true }, [Validators.required]], // 幼兒性別
    childId: [{ value: '', disabled: true }], // 幼兒身分證號碼
    childBornDate: [{ value: '', disabled: true }], // 預產日期
    childBirthDate: [{ value: '', disabled: true }], // 幼兒出生日期
    parity: [{ value: '1', disabled: true }, Validators.required], // 是否為多胞胎（否）
    parity_num: [{ value: 0, disabled: true }, Validators.required], // 同胎次序
    livingCityCode: [{ value: '', disabled: true }, Validators.required], // 幼兒現居城市
    livingAreaCode: [{ value: '', disabled: true }, Validators.required], // 幼兒現居區域
    livingAdress: [{ value: '', disabled: true }, Validators.required], // 幼兒詳細地址
    regCityCode: [{ value: '', disabled: true }], // 幼兒戶籍城市
    regAreaCode: [{ value: '', disabled: true }], // 幼兒戶籍區域
    regAddress: [{ value: '', disabled: true }], // 幼兒戶籍地址

    p1_hosp_city_area_a: [{ value: '', disabled: true }], // 幼兒專責院所 市
    p1_hosp_city_area_b: [{ value: '', disabled: true }], // 幼兒專責院所 區
    p1_hosp_code: [{ value: '', disabled: true }], // 幼兒專責院所
    p1_childDoc: [{ value: '', disabled: true }], // 幼兒專責醫師
    p1_application_status: [{ value: '', disabled: true }], // 媒合狀態
    p1_rejectionReasonDesc: [{ value: '', disabled: true }, Validators.maxLength(4000)], // 未能同意收案原因
    p1_childDocName: [{ value: '', disabled: true }], // 幼兒專責醫師名稱
    p1_hosp_Name: [{ value: '', disabled: true }], // 幼兒專責院所名稱

    p2_hosp_city_area_a: [{ value: '', disabled: true }], // 幼兒專責院所 市
    p2_hosp_city_area_b: [{ value: '', disabled: true }], // 幼兒專責院所 區
    p2_hosp_code: [{ value: '', disabled: true }], // 幼兒專責院所
    p2_childDoc: [{ value: '', disabled: true }], // 幼兒專責醫師
    p2_application_status: [{ value: '', disabled: true }], // 媒合狀態
    p2_rejectionReasonDesc: [{ value: '', disabled: true }, Validators.maxLength(4000)], // 未能同意收案原因
    p2_childDocName: [{ value: '', disabled: true }], // 幼兒專責醫師名稱
    p2_hosp_Name: [{ value: '', disabled: true }], // 幼兒專責院所名稱

    p3_hosp_city_area_a: [{ value: '', disabled: true }], // 幼兒專責院所 市
    p3_hosp_city_area_b: [{ value: '', disabled: true }], // 幼兒專責院所 區
    p3_hosp_code: [{ value: '', disabled: true }], // 幼兒專責院所
    p3_childDoc: [{ value: '', disabled: true }], // 幼兒專責醫師
    p3_application_status: [{ value: '', disabled: true }], // 媒合狀態
    p3_rejectionReasonDesc: [{ value: '', disabled: true }, Validators.maxLength(4000)], // 未能同意收案原因
    p3_childDocName: [{ value: '', disabled: true }], // 幼兒專責醫師名稱
    p3_hosp_Name: [{ value: '', disabled: true }], // 幼兒專責院所名稱

    appli_hosp_city_area_a: [{ value: '', disabled: true }], // 幼兒專責院所 市
    appli_hosp_city_area_b: [{ value: '', disabled: true }], // 幼兒專責院所 區
    appli_hosp_code: [{ value: '', disabled: true }], // 幼兒專責院所
    appli_childDoc: [{ value: '', disabled: true }], // 幼兒專責醫師
    appli_childDocName: [{ value: '', disabled: true }], // 幼兒專責醫師名稱
    appli_hosp_Name: [{ value: '', disabled: true }], // 幼兒專責院所名稱
    application_status: [{ value: '', disabled: true }], // 媒合狀態
  });

  livingAreaCode_list: any = [];
  regAreaCode_list: any = [];

  p1_hosp_city_area_b_list: any = [];
  p1_hosp_code_list: any = [];
  p1_childDoc_list: any = [];

  p2_hosp_city_area_b_list: any = [];
  p2_hosp_code_list: any = [];
  p2_childDoc_list: any = [];

  p3_hosp_city_area_b_list: any = [];
  p3_hosp_code_list: any = [];
  p3_childDoc_list: any = [];

  appli_hosp_city_area_b_list: any = [];
  appli_hosp_code_list: any = [];
  appli_childDoc_list: any = [];

  async get_city_area_code() {
    return new Promise((resolve, reject) => {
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

    return new Promise((resolve, reject) => {
      this.commonApiService.get_code_id(data_import).subscribe(
        (response: any) => {
          const list = response.map((option: any) => {
            return {
              'name': option.codeDtlDesc,
              'value': option.codeNo,
            }
          });
          if (code_id === 'RELATION_TYPE') {
            this.contactRelation_list = list;
          } else if (code_id === 'ApplyJoinContact_Nationality') {
            this.Nationality_list = list;
          } else if (code_id === 'CASE_ACCEPT_LIST_STATUS') {
            this.application_status_list = list;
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

  search_match_hosp_code(city: string, area: string, role: string = '2') {
    const data_import = {
      cityCode: city,
      areaCode: area,
      roleCode: role,
    };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_hosp_list(data_import).subscribe(
        (response: any) => {
          resolve(response);
        },
        (error) => {
          console.error('Hospital search error:', error);
          resolve([])
        }
      );
    })
  }

  search_account_list(unit_id: number): Promise<any> {
    const data_import = {
      unit_id: unit_id,
    };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_list(data_import).subscribe(
        (response: any) => {
          resolve(response); // 將查詢結果返回給調用者
        },
        (error) => {
          console.error('查詢失敗:', error);
          reject(error); // 返回錯誤給調用者
        }
      );
    });
  }

  search_match_hosp_doc(hosp: string) {
    const data_import = {
      hosp_code: hosp
    };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_hosp_doc(data_import).subscribe(
        (response: any) => {
          resolve(response);
        },
        (error) => {
          console.error('Doctor search error:', error);
          resolve([])
        }
      );
    })
  }

  async changeCaseStatus(newStatus: '0' | '1') {
    const user = this.user_obj;
    const data = this.ori_data_save;


    // 如果當前狀態已經是目標狀態，直接返回，不繼續執行
    if (data.IsActive === newStatus) {
      return;
    } else {
      const result = await this.sweetAlertService.showConfirm(
        '確定要變更案件狀態？',
        newStatus === '1' ? '此操作將 <b>啟用</b> 案件，是否繼續？' : '此操作將 <b>關閉</b> 案件，是否繼續？'
      );

      if (!result.isConfirmed) {
        return;
      }
    }

    this.loadingService.OpenLoading();

    try {
      const updateData = {
        Sno: data.Sno, // ⚠️ 用 ContacCaseNO，後端是用這個找資料
        IsActive: newStatus,
        ModifyUser: user.useraccount
      };

      const response = await firstValueFrom(
        this.commonApiService.changeCaseStatus(updateData)
      );

      if (response?.success) {
        // 成功提示
        await this.sweetAlertService.showSuccess(response.message || '狀態更新成功');
        this.back()
      } else {
        // 失敗提示
        await this.sweetAlertService.showError(response.message || '狀態更新失敗');
      }

    } catch (error) {
      await this.commonService.handleError(error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  async onAcceptCase() {
    let confirmResult: any;

    if (this.editContactData) {
      confirmResult = await this.sweetAlertService.showConfirm(
        '發信確認',
        '請問是否需要補發"申請成功"信件給家長?'
      );
    }

    const form_values = this.parentApplyForm.getRawValue();
    const requestData = {
      ...form_values,
      unit_id: 0,
      editContactData: this.editContactData,
      editReserveData: this.editReserveData,
      editMatchData: this.editMatchData
    };

    if (this.parentApplyForm.valid) {
      this.loadingService.OpenLoading();

      const emailSuccessMessages: string[] = [];

      try {
        const response = await firstValueFrom(
          this.parentApplyService.hosp_update_admin(requestData)
        );

        const { success, results } = response;

        const contactResult = results.find((r: any) => r.target === 'editContactData');
        const reserveResult = results.find((r: any) => r.target === 'editReserveData');
        const matchResult = results.find((r: any) => r.target === 'editMatchData');

        const failedResults = results.filter((r: { success: boolean }) => !r.success);

        if (failedResults.length > 0) {
          const failedMessagesHtml = failedResults
            .map((r: { message: any }) => r.message)
            .join('<br>');
          await this.sweetAlertService.showError(`部分資料更新失敗：<br>${failedMessagesHtml}`);
          return;
        }

        // ✅ 家長資料變更後發信
        if (this.editContactData && contactResult?.success && confirmResult?.isConfirmed) {
          try {
            const mailinfo = {
              contactEmail: form_values.contactEmail,
              ContacCaseNO: form_values.ContacCaseNO,
              usertype: 'FinishToParent'
            };

            await this.sendEmail(mailinfo);
            emailSuccessMessages.push('已發送「申請成功通知信」給家長');
          } catch (err) {
            const errorMessage = err instanceof Error ? err.message : '發送過程中發生未知錯誤';
            await this.sweetAlertService.showError(`郵件發送失敗: ${errorMessage}`);
          }
        }

        // ✅ 媒合後發信給家長
        if (this.editMatchData && matchResult?.success) {
          try {
            const mailinfo = {
              contactEmail: form_values.contactEmail,
              ContacCaseNO: form_values.ContacCaseNO,
              usertype: 'AgreeToParent',
              HospName: form_values.appli_hosp_Name
            };

            await this.sendEmail(mailinfo);
            emailSuccessMessages.push('已發送「媒合通知信」給家長');
          } catch (err) {
            const errorMessage = err instanceof Error ? err.message : '發送過程中發生未知錯誤';
            await this.sweetAlertService.showError(`郵件發送失敗: ${errorMessage}`);
          }

          // ✅ 發信給衛生局（如為舊案）
          try {
            if (this.ori_data_save.OldCaseId) {
              const oldCaseResponse = await firstValueFrom(
                this.parentApplyService.findOldCase(this.ori_data_save.OldCaseId)
              );

              const oldCaseHosp = oldCaseResponse?.object?.[0]?.KidsHopsName || '';

              if (oldCaseHosp && this.ori_data_save.CaseType === '2') {
                const bureauCityCode = requestData.p1_hosp_city_area_a;
                const hospbureauObj: any = await this.search_match_hosp_code(bureauCityCode, '', '1');
                const bureau_name = hospbureauObj[0].OrganName;
                const account_list: any = await this.search_account_list(hospbureauObj[0].OrganSno);
                const bureauEmails = account_list.map((a: any) => a.email);

                const listContent = [{
                  // ChildId: requestData.childId,
                  ContactName: requestData.contactName,
                  ContactTel: requestData.contactTel,
                  hospname: oldCaseHosp
                }];

                if (bureauEmails?.length > 0) {
                  const mailinfo = {
                    contactEmail: bureauEmails,
                    ContacCaseNO: form_values.ContacCaseNO,
                    usertype: 'ChangeToBureau',
                    HospName: bureau_name,
                    ListContent: listContent
                  };

                  try {
                    await this.sendEmail(mailinfo);
                    emailSuccessMessages.push('已發送「媒合完成通知信」給衛生局');
                  } catch (err) {
                    const errorMessage = err instanceof Error ? err.message : '發送過程中發生未知錯誤';
                    await this.sweetAlertService.showError(`郵件發送失敗: ${errorMessage}`);
                  }
                }
              }
            }
          } catch (error) {
            console.error('查詢舊案件資料失敗:', error);
          }
        }

        // ✅ 彙整顯示發信成功訊息（若有）
        if (emailSuccessMessages.length > 0) {
          await this.sweetAlertService.showSuccess(emailSuccessMessages.join('<br>'));
        }

        // ✅ 全部完成提示
        await this.sweetAlertService.showSuccess(`資料變更完成`);

        this.router.navigateByUrl('/parentsapplyAdmin');

      } catch (err) {
        console.error('更新失敗:', err);
        const errorMessage = this.sweetAlertService.getHttpErrorMessage(err);
        await this.sweetAlertService.showError(`資料更新失敗: ${errorMessage}`);
      } finally {
        this.loadingService.CloseLoading();
      }
    }
  }


  back() {
    this.router.navigateByUrl('/parentsapplyAdmin');
  }

  async sendEmail(Data: any): Promise<void> {
    return new Promise((resolve, reject) => {
      this.http.post<any>('/admin/api/verification/sendemail', {
        email: Data.contactEmail,
        ContacCaseNO: Data.ContacCaseNO,
        UserType: Data.usertype,
        HospName: Data.HospName ?? null,
        ListContent: Data.ListContent ?? null,
        StartDate: null,
        EndDate: null,
      }).subscribe({
        next: (res) => {
          if (res?.success) {
            resolve();
          } else {
            console.error('Email API 回傳錯誤:', res?.message);
            reject(res?.message || 'Email API 發送失敗');
          }
        },
        error: (error) => {
          console.error('Email寄送失敗 (To Parent)', error);
          reject('Email寄送失敗，請確認信箱是否正確');
        }
      });
    });
  }

  // 變更家長幼兒資料
  enableContactRelation() {
    const fields = [
      'contactRelation', 'contactName', 'contactIdno', 'momNationality', 'momIdno',
      'contactTel', 'contactEmail', 'isborn', 'childName', 'ChildSex', 'childId',
      'childBornDate', 'childBirthDate', 'parity', 'parity_num', 'livingCityCode',
      'livingAreaCode', 'livingAdress', 'regCityCode', 'regAreaCode', 'regAddress',
      'KidNoCensus'
    ];

    fields.forEach(field => {
      this.parentApplyForm.get(field)?.enable();

      if (this.ori_data[field] !== undefined) {
        this.parentApplyForm.get(field)?.patchValue(this.ori_data[field], { emitEvent: false });
      }
    });

    this.editContactData = true;
  }

  // 變更衛生局媒合資料
  async enableMatchRelation() {
    const fields = [
      'appli_hosp_city_area_a', 'appli_hosp_city_area_b',
      'appli_hosp_code', 'appli_childDoc',
      'application_status'
    ];

    fields.forEach(field => {
      this.parentApplyForm.get(field)?.enable();
    });

    this.editMatchData = true;

    // 初始化選單選項（city、hosp、doc）
    const areaA = this.ori_data.appli_hosp_city_area_a;
    const areaB = this.ori_data.appli_hosp_city_area_b;
    const hospCode = this.ori_data.appli_hosp_code;

    if (areaA) {
      this.appli_hosp_city_area_b_list = this.cityAreaB.filter(
        (opt: any) => opt.areaCode.slice(0, 2) === areaA
      );

      if (areaB) {
        this.appli_hosp_code_list = await this.search_match_hosp_code(areaA, areaB);

        if (hospCode) {
          this.appli_childDoc_list = await this.search_match_hosp_doc(hospCode);
        }
      }
    }

    // 等初始化完成後再設定表單值
    fields.forEach(field => {
      if (this.ori_data[field] !== undefined) {
        this.parentApplyForm.get(field)?.patchValue(this.ori_data[field], { emitEvent: false });
      }
    });

    // 立即賦值 appli_hosp_Name（不用等 valueChanges）
    const selectedHospCode = this.ori_data.appli_hosp_code;
    if (selectedHospCode) {
      const selectedHosp = this.appli_hosp_code_list.find((h: any) => h.OrganCode === selectedHospCode);
      this.parentApplyForm.get('appli_hosp_Name')?.patchValue(
        selectedHosp ? selectedHosp.OrganName : '', { emitEvent: false }
      );
    }

    // // 設定監聽（仍保留之後選單變動可以更新）
    // this.parentApplyForm.get('appli_hosp_code')?.valueChanges.subscribe((selectedCode: any) => {
    //   const selectedHosp = this.appli_hosp_code_list.find((h: any) => h.OrganCode === selectedCode);
    //   this.parentApplyForm.get('appli_hosp_Name')?.patchValue(
    //     selectedHosp ? selectedHosp.OrganName : '', { emitEvent: false }
    //   );
    // });

    // appli_childDoc 對應 appli_childDocName
    const selectedAccount = this.parentApplyForm.get('appli_childDoc')?.value;
    if (selectedAccount) {
      const selectedDoctor = this.appli_childDoc_list.find((doc: any) => doc.account === selectedAccount);
      if (selectedDoctor) {
        this.parentApplyForm.get('appli_childDocName')?.patchValue(
          selectedDoctor.doctorName, { emitEvent: false }
        );
      }
    }
  }

  // 變更志願序資料
  async enableReserveRelation() {
    const fields = [
      'p1_application_status', 'p1_rejectionReasonDesc',
      'p2_application_status', 'p2_rejectionReasonDesc',
      'p3_application_status', 'p3_rejectionReasonDesc',
      'p1_hosp_city_area_a', 'p1_hosp_city_area_b', 'p1_hosp_code', 'p1_childDoc',
      'p2_hosp_city_area_a', 'p2_hosp_city_area_b', 'p2_hosp_code', 'p2_childDoc',
      'p3_hosp_city_area_a', 'p3_hosp_city_area_b', 'p3_hosp_code', 'p3_childDoc'
    ];

    fields.forEach(field => {
      this.parentApplyForm.get(field)?.enable();
    });

    this.editReserveData = true;

    // 第1志願
    if (this.ori_data.p1_hosp_city_area_a) {
      this.p1_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === this.ori_data.p1_hosp_city_area_a
      );

      if (this.ori_data.p1_hosp_city_area_b) {
        this.p1_hosp_code_list = await this.search_match_hosp_code(
          this.ori_data.p1_hosp_city_area_a,
          this.ori_data.p1_hosp_city_area_b
        );

        if (this.ori_data.p1_hosp_code) {
          this.p1_childDoc_list = await this.search_match_hosp_doc(this.ori_data.p1_hosp_code);

          // ✅ 帶入醫院名稱
          const hosp = this.p1_hosp_code_list.find((h: any) => h.OrganCode === this.ori_data.p1_hosp_code);
          if (hosp) {
            this.parentApplyForm.get('p1_hosp_Name')?.patchValue(hosp.OrganName, { emitEvent: false });
          }

          // ✅ 帶入醫師名稱
          const doc = this.p1_childDoc_list.find((d: any) => d.account === this.ori_data.p1_childDoc);
          if (doc) {
            this.parentApplyForm.get('p1_childDocName')?.patchValue(doc.doctorName, { emitEvent: false });
          }
        }
      }
    }

    // 第2志願
    if (this.ori_data.p2_hosp_city_area_a) {
      this.p2_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === this.ori_data.p2_hosp_city_area_a
      );

      if (this.ori_data.p2_hosp_city_area_b) {
        this.p2_hosp_code_list = await this.search_match_hosp_code(
          this.ori_data.p2_hosp_city_area_a,
          this.ori_data.p2_hosp_city_area_b
        );

        if (this.ori_data.p2_hosp_code) {
          this.p2_childDoc_list = await this.search_match_hosp_doc(this.ori_data.p2_hosp_code);

          const hosp = this.p2_hosp_code_list.find((h: any) => h.OrganCode === this.ori_data.p2_hosp_code);
          if (hosp) {
            this.parentApplyForm.get('p2_hosp_Name')?.patchValue(hosp.OrganName, { emitEvent: false });
          }

          const doc = this.p2_childDoc_list.find((d: any) => d.account === this.ori_data.p2_childDoc);
          if (doc) {
            this.parentApplyForm.get('p2_childDocName')?.patchValue(doc.doctorName, { emitEvent: false });
          }
        }
      }
    }

    // 第3志願
    if (this.ori_data.p3_hosp_city_area_a) {
      this.p3_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) =>
        option1.areaCode.slice(0, 2) === this.ori_data.p3_hosp_city_area_a
      );

      if (this.ori_data.p3_hosp_city_area_b) {
        this.p3_hosp_code_list = await this.search_match_hosp_code(
          this.ori_data.p3_hosp_city_area_a,
          this.ori_data.p3_hosp_city_area_b
        );

        if (this.ori_data.p3_hosp_code) {
          this.p3_childDoc_list = await this.search_match_hosp_doc(this.ori_data.p3_hosp_code);

          const hosp = this.p3_hosp_code_list.find((h: any) => h.OrganCode === this.ori_data.p3_hosp_code);
          if (hosp) {
            this.parentApplyForm.get('p3_hosp_Name')?.patchValue(hosp.OrganName, { emitEvent: false });
          }

          const doc = this.p3_childDoc_list.find((d: any) => d.account === this.ori_data.p3_childDoc);
          if (doc) {
            this.parentApplyForm.get('p3_childDocName')?.patchValue(doc.doctorName, { emitEvent: false });
          }
        }
      }
    }

    // 確保 DOM 更新完成
    await new Promise(resolve => setTimeout(resolve, 0));

    // 初始化原始欄位資料
    fields.forEach(fieldKey => {
      if (this.ori_data[fieldKey] && this.parentApplyForm.controls[fieldKey]) {
        this.parentApplyForm.controls[fieldKey].patchValue(this.ori_data[fieldKey], { emitEvent: false });
      }
    });
  }
}
