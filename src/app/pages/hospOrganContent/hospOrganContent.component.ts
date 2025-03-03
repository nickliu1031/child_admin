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
  selector: 'app-hospOrganContent',
  templateUrl: './hospOrganContent.component.html',
  styleUrl: './hospOrganContent.component.scss',
})
export class HospOrganContentComponent implements OnInit {
  Page_Param: any;
  ori_data: any;

  //測試用
  tabs: string = '1';
  OrganStatus: string = 'OFF';
  // selectedTab: string = 'HealthBureau';
  selectedTab: string = 'ManagementCenter';
  // selectedTab: string = 'Hospital';

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  contactRelation_list = [];
  Nationality_list = [];

  cities: cities[] = []; // 縣市資料
  districts: districts[] = []; // 區域資料
  hospitals: hospitals[] = []; // 醫院資料
  processingUnits: ProcessingUnit[] = []; // 處理單位選項
  showRejectionReason: boolean = false;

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
        
        // 先取得所有基礎資料
        await Promise.all([
          this.get_code_id('RELATION_TYPE'),
          this.get_code_id('ApplyJoinContact_Nationality'),
          this.get_city_area_code()
        ]);

        // 取得表單資料
        this.ori_data = await this.get_data();
        this.ori_data_save = { ...this.ori_data };

        // 初始化表單
        await this.form_item_init();

        // 設定表單監聽
        this.form_change();

        // 初始化連動資料
        // if (this.ori_data.appli_hosp_city_area_a) {
        //   // 設定區域選項
        //   this.appli_hosp_city_area_b_list = this.cityAreaB.filter(
        //     (option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.appli_hosp_city_area_a
        //   );
          
        //   // 設定醫院選項
        //   if (this.ori_data.appli_hosp_city_area_b) {
        //     const hospitals = await this.search_match_hosp_code(
        //       this.ori_data.appli_hosp_city_area_a, 
        //       this.ori_data.appli_hosp_city_area_b
        //     );
        //     this.appli_hosp_code_list = hospitals;
            
        //     // 設定醫師選項
        //     if (this.ori_data.appli_hosp_code) {
        //       const doctors = await this.search_match_hosp_doc(
        //         this.ori_data.appli_hosp_code
        //       );
        //       this.appli_childDoc_list = doctors;
              
        //       // 手動設定表單值
        //       this.parentApplyForm.patchValue({
        //         appli_hosp_code: this.ori_data.appli_hosp_code,
        //         appli_childDoc: this.ori_data.appli_childDoc
        //       }, { emitEvent: false });
        //     }
        //   }
        // }
      } catch (error) {
        console.error('Error during initialization:', error);
      } finally {
        // **確保 loading 停止**
        this.loadingService.CloseLoading();
      }
    });    
  }

  async get_data() {
    const data_import: any = {
      ContacCaseNO: this.Page_Param.ContacCaseNO,
    };

    return new Promise((resolve, reject) => {
      this.parentApplyService.findbureau(data_import).subscribe(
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

    for (const key of Object.keys(this.ori_data) as (keyof any)[]) {
      let item = this.ori_data[key];

      if (this.parentApplyForm.controls[key]) {
        //this.parentApplyForm.controls[key].setValue(item);
        this.parentApplyForm.controls[key].patchValue(item, { emitEvent: false });
      }

      if (key === 'livingCityCode') {
        this.livingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      }

      // if (key === 'regCityCode') {
      //   this.regAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      // }

      // //#region 第一家 預約 幼兒專責院所
      // if (key === 'p1_hosp_city_area_a') {
      //   this.p1_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      // }
      // if (this.parentApplyForm.get('p1_hosp_city_area_a').value && this.parentApplyForm.get('p1_hosp_city_area_b').value) {
      //   if (!this.p1_hosp_code_list.length) {
      //     this.p1_hosp_code_list = await this.search_match_hosp_code(this.parentApplyForm.get('p1_hosp_city_area_a').value, this.parentApplyForm.get('p1_hosp_city_area_b').value);
      //   }
      // }
      // if (this.parentApplyForm.get('p1_hosp_city_area_a').value && this.parentApplyForm.get('p1_hosp_city_area_b').value && this.parentApplyForm.get('p1_hosp_code').value) {
      //   if (!this.p1_childDoc_list.length)
      //     this.p1_childDoc_list = await this.search_match_hosp_doc(this.parentApplyForm.get('p1_hosp_code').value);
      // }
      // //#endregion

      // //#region 第二家 預約 幼兒專責院所
      // if (key === 'p2_hosp_city_area_a') {
      //   this.p2_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      // }
      // if (this.parentApplyForm.get('p2_hosp_city_area_a').value && this.parentApplyForm.get('p2_hosp_city_area_b').value) {
      //   if (!this.p2_hosp_code_list.length) {
      //     this.p2_hosp_code_list = await this.search_match_hosp_code(this.parentApplyForm.get('p2_hosp_city_area_a').value, this.parentApplyForm.get('p2_hosp_city_area_b').value);
      //   }
      // }
      // if (this.parentApplyForm.get('p2_hosp_city_area_a').value && this.parentApplyForm.get('p2_hosp_city_area_b').value && this.parentApplyForm.get('p2_hosp_code').value) {
      //   if (!this.p2_childDoc_list.length)
      //     this.p2_childDoc_list = await this.search_match_hosp_doc(this.parentApplyForm.get('p2_hosp_code').value);
      // }
      // //#endregion

      // //#region 第三家 預約 幼兒專責院所
      // if (key === 'p3_hosp_city_area_a') {
      //   this.p3_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      // }
      // if (this.parentApplyForm.get('p3_hosp_city_area_a').value && this.parentApplyForm.get('p3_hosp_city_area_b').value) {
      //   if (!this.p3_hosp_code_list.length) {
      //     this.p3_hosp_code_list = await this.search_match_hosp_code(this.parentApplyForm.get('p3_hosp_city_area_a').value, this.parentApplyForm.get('p3_hosp_city_area_b').value);
      //   }
      // }
      // if (this.parentApplyForm.get('p3_hosp_city_area_a').value && this.parentApplyForm.get('p3_hosp_city_area_b').value && this.parentApplyForm.get('p3_hosp_code').value) {
      //   if (!this.p3_childDoc_list.length)
      //     this.p3_childDoc_list = await this.search_match_hosp_doc(this.parentApplyForm.get('p3_hosp_code').value);
      // }
      // //#endregion

      // //#region 衛生局媒合 幼兒專責院所
      // if (key === 'appli_hosp_city_area_a') {
      //   this.appli_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      // }
      // if (this.parentApplyForm.get('appli_hosp_city_area_a').value && this.parentApplyForm.get('appli_hosp_city_area_b').value) {
      //   if (!this.appli_hosp_code_list.length) {
      //     this.appli_hosp_code_list = await this.search_match_hosp_code(this.parentApplyForm.get('appli_hosp_city_area_a').value, this.parentApplyForm.get('appli_hosp_city_area_b').value);
      //   }
      // }
      // if (this.parentApplyForm.get('appli_hosp_city_area_a').value && this.parentApplyForm.get('appli_hosp_city_area_b').value && this.parentApplyForm.get('appli_hosp_code').value) {
      //   if (!this.appli_childDoc_list.length)
      //     this.appli_childDoc_list = await this.search_match_hosp_doc(this.parentApplyForm.get('appli_hosp_code').value);
      // }
      // //#endregion
    }
  }

  form_change() {
    this.parentApplyForm.get('livingCityCode').valueChanges.subscribe((option: any) => {
      this.livingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    });
    // this.parentApplyForm.get('regCityCode').valueChanges.subscribe((option: any) => {
    //   this.regAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    // });

    // //#region 第一家預約院所資訊

    // //#region 觸發查詢 市、區內的院所
    // this.parentApplyForm.get('p1_hosp_city_area_a').valueChanges.subscribe(async (option: any) => {
    //   const city = this.parentApplyForm.controls['p1_hosp_city_area_a'].value;
    //   const area = this.parentApplyForm.controls['p1_hosp_city_area_b'].value;

    //   if (city && area) {
    //     this.p1_hosp_code_list = await this.search_match_hosp_code(city, area);
    //   }
    // });

    // this.parentApplyForm.get('p1_hosp_city_area_b').valueChanges.subscribe(async (option: any) => {
    //   const city = this.parentApplyForm.controls['p1_hosp_city_area_a'].value;
    //   const area = this.parentApplyForm.controls['p1_hosp_city_area_b'].value;

    //   if (city && area) {
    //     this.p1_hosp_code_list = await this.search_match_hosp_code(city, area);
    //   }
    // });
    // //#endregion

    // this.parentApplyForm.get('p1_hosp_city_area_a').valueChanges.subscribe((option: any) => {
    //   this.p1_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    //   this.parentApplyForm.controls['p1_hosp_city_area_b'].setValue('')
    //   this.parentApplyForm.controls['p1_hosp_code'].setValue('')
    //   this.parentApplyForm.controls['p1_childDoc'].setValue('')
    // });
    // this.parentApplyForm.get('p1_hosp_city_area_b').valueChanges.subscribe((option: any) => {
    //   this.parentApplyForm.controls['p1_hosp_code'].setValue('')
    //   this.parentApplyForm.controls['p1_childDoc'].setValue('')
    // });
    // this.parentApplyForm.get('p1_hosp_code').valueChanges.subscribe(async (option: any) => {
    //   const hosp_code = this.parentApplyForm.controls['p1_hosp_code'].value;
    //   if (hosp_code) {
    //     this.p1_childDoc_list = await this.search_match_hosp_doc(hosp_code);
    //   }
    //   this.parentApplyForm.controls['p1_childDoc'].setValue('')
    // });
    // //#endregion 

    // //#region 第二家預約院所資訊

    // //#region 觸發查詢 市、區內的院所
    // this.parentApplyForm.get('p2_hosp_city_area_a').valueChanges.subscribe(async (option: any) => {
    //   const city = this.parentApplyForm.controls['p2_hosp_city_area_a'].value;
    //   const area = this.parentApplyForm.controls['p2_hosp_city_area_b'].value;

    //   if (city && area) {
    //     this.p2_hosp_code_list = await this.search_match_hosp_code(city, area);
    //   }
    // });

    // this.parentApplyForm.get('p2_hosp_city_area_b').valueChanges.subscribe(async (option: any) => {
    //   const city = this.parentApplyForm.controls['p2_hosp_city_area_a'].value;
    //   const area = this.parentApplyForm.controls['p2_hosp_city_area_b'].value;

    //   if (city && area) {
    //     this.p2_hosp_code_list = await this.search_match_hosp_code(city, area);
    //   }
    // });
    // //#endregion

    // this.parentApplyForm.get('p2_hosp_city_area_a').valueChanges.subscribe((option: any) => {
    //   this.p2_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    //   this.parentApplyForm.controls['p2_hosp_city_area_b'].setValue('')
    //   this.parentApplyForm.controls['p2_hosp_code'].setValue('')
    //   this.parentApplyForm.controls['p2_childDoc'].setValue('')
    // });
    // this.parentApplyForm.get('p2_hosp_city_area_b').valueChanges.subscribe((option: any) => {
    //   this.parentApplyForm.controls['p2_hosp_code'].setValue('')
    //   this.parentApplyForm.controls['p2_childDoc'].setValue('')
    // });
    // this.parentApplyForm.get('p2_hosp_code').valueChanges.subscribe(async (option: any) => {
    //   const hosp_code = this.parentApplyForm.controls['p2_hosp_code'].value;
    //   if (hosp_code) {
    //     this.p2_childDoc_list = await this.search_match_hosp_doc(hosp_code);
    //   }
    //   this.parentApplyForm.controls['p2_childDoc'].setValue('')
    // });
    // //#endregion 

    // //#region 第三家預約院所資訊

    // //#region 觸發查詢 市、區內的院所
    // this.parentApplyForm.get('p3_hosp_city_area_a').valueChanges.subscribe(async (option: any) => {
    //   const city = this.parentApplyForm.controls['p3_hosp_city_area_a'].value;
    //   const area = this.parentApplyForm.controls['p3_hosp_city_area_b'].value;

    //   if (city && area) {
    //     this.p3_hosp_code_list = await this.search_match_hosp_code(city, area);
    //   }
    // });

    // this.parentApplyForm.get('p3_hosp_city_area_b').valueChanges.subscribe(async (option: any) => {
    //   const city = this.parentApplyForm.controls['p3_hosp_city_area_a'].value;
    //   const area = this.parentApplyForm.controls['p3_hosp_city_area_b'].value;

    //   if (city && area) {
    //     this.p3_hosp_code_list = await this.search_match_hosp_code(city, area);
    //   }
    // });
    // //#endregion

    // this.parentApplyForm.get('p3_hosp_city_area_a').valueChanges.subscribe((option: any) => {
    //   this.p3_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    //   this.parentApplyForm.controls['p3_hosp_city_area_b'].setValue('')
    //   this.parentApplyForm.controls['p3_hosp_code'].setValue('')
    //   this.parentApplyForm.controls['p3_childDoc'].setValue('')
    // });
    // this.parentApplyForm.get('p3_hosp_city_area_b').valueChanges.subscribe((option: any) => {
    //   this.parentApplyForm.controls['p3_hosp_code'].setValue('')
    //   this.parentApplyForm.controls['p3_childDoc'].setValue('')
    // });
    // this.parentApplyForm.get('p3_hosp_code').valueChanges.subscribe(async (option: any) => {
    //   const hosp_code = this.parentApplyForm.controls['p3_hosp_code'].value;
    //   if (hosp_code) {
    //     this.p3_childDoc_list = await this.search_match_hosp_doc(hosp_code);
    //   }
    //   this.parentApplyForm.controls['p3_childDoc'].setValue('')
    // });
    // //#endregion 

    // // 市區連動
    // this.parentApplyForm.get('appli_hosp_city_area_a').valueChanges.subscribe(async (option: any) => {
    //   if (option) {
    //     // 更新區域選項
    //     this.appli_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => 
    //       option1.areaCode.slice(0, 2) === option
    //     );
        
    //     const area = this.parentApplyForm.get('appli_hosp_city_area_b').value;
    //     if (area) {
    //       // 更新醫院選項
    //       this.appli_hosp_code_list = await this.search_match_hosp_code(option, area);
    //     }
    //   }
    // });

    // // 區域變更時更新醫院
    // this.parentApplyForm.get('appli_hosp_city_area_b').valueChanges.subscribe(async (option: any) => {
    //   if (option) {
    //     const city = this.parentApplyForm.get('appli_hosp_city_area_a').value;
    //     this.appli_hosp_code_list = await this.search_match_hosp_code(city, option);
    //   }
    // });

    // // 醫院變更時更新醫師
    // this.parentApplyForm.get('appli_hosp_code').valueChanges.subscribe(async (option: any) => {
    //   if (option) {
    //     this.appli_childDoc_list = await this.search_match_hosp_doc(option);
    //   }
    // });
  }

  parentApplyForm: any = this.fb.group({
    ContacCaseNO: [{ value: '', disabled: true }, Validators.required], // 案件編號

    contactRelation: [{ value: '', disabled: false }, [Validators.required]], //聯絡人關係
    contactIdno: [{ value: '', disabled: false }], //聯絡人身分證字號
    momNationality: [{ value: '0', disabled: false }, [Validators.required]], //媽媽身分證國籍
    momIdno: [{ value: '', disabled: false }, [Validators.required]], //媽媽身分證字號
    
    
    isborn: [{ value: true, disabled: false }, [Validators.required]], //是否出生
    
    childName: [{ value: '', disabled: false }, Validators.required], // 幼兒姓名
    ChildSex: [{ value: '1', disabled: false }, [Validators.required]], // 幼兒性別
    childId: [{ value: '', disabled: false }], // 幼兒身分證號碼
    childBornDate: [{ value: '', disabled: false }], // 預產日期
    childBirthDate: [{ value: '', disabled: false }], // 幼兒出生日期
    parity: [{ value: '1', disabled: false }, Validators.required], // 是否為多胞胎（否）
    parity_num: [{ value: 0, disabled: false }, Validators.required], // 同胎次序

    // livingCityCode: [{ value: '', disabled: false }, Validators.required], // 幼兒現居城市
    // livingAreaCode: [{ value: '', disabled: false }, Validators.required], // 幼兒現居區域
    // livingAdress: [{ value: '', disabled: false }, Validators.required], // 幼兒詳細地址

    regCityCode: [{ value: '', disabled: false }], // 幼兒戶籍城市
    regAreaCode: [{ value: '', disabled: false }], // 幼兒戶籍區域
    regAddress: [{ value: '', disabled: false }], // 幼兒戶籍地址

    p1_hosp_city_area_a: [{ value: '', disabled: true }], // 幼兒專責院所 市
    p1_hosp_city_area_b: [{ value: '', disabled: true }], // 幼兒專責院所 區
    p1_hosp_code: [{ value: '', disabled: true }], // 幼兒專責院所
    p1_childDoc: [{ value: '', disabled: true }], // 幼兒專責醫師
    p1_application_status_desc: [{ value: '', disabled: true }], // 媒合狀態描述
    p1_rejectionReasonDesc: [{ value: '', disabled: true }, Validators.maxLength(4000)], // 未能同意收案原因

    p2_hosp_city_area_a: [{ value: '', disabled: true }], // 幼兒專責院所 市
    p2_hosp_city_area_b: [{ value: '', disabled: true }], // 幼兒專責院所 區
    p2_hosp_code: [{ value: '', disabled: true }], // 幼兒專責院所
    p2_childDoc: [{ value: '', disabled: true }], // 幼兒專責醫師
    p2_application_status_desc: [{ value: '', disabled: true }], // 媒合狀態描述
    p2_rejectionReasonDesc: [{ value: '', disabled: true }, Validators.maxLength(4000)], // 未能同意收案原因

    p3_hosp_city_area_a: [{ value: '', disabled: true }], // 幼兒專責院所 市
    p3_hosp_city_area_b: [{ value: '', disabled: true }], // 幼兒專責院所 區
    p3_hosp_code: [{ value: '', disabled: true }], // 幼兒專責院所
    p3_childDoc: [{ value: '', disabled: true }], // 幼兒專責醫師
    p3_application_status_desc: [{ value: '', disabled: true }], // 媒合狀態描述
    p3_rejectionReasonDesc: [{ value: '', disabled: true }, Validators.maxLength(4000)], // 未能同意收案原因

    appli_hosp_city_area_a: [{ value: '', disabled: true }], // 幼兒專責院所 市
    appli_hosp_city_area_b: [{ value: '', disabled: true }], // 幼兒專責院所 區
    appli_hosp_code: [{ value: '', disabled: true }], // 幼兒專責院所
    appli_childDoc: [{ value: '', disabled: true }], // 幼兒專責醫師

    application_status: [{ value: '', disabled: true }], // 媒合狀態

    // new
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
    PreProcess: [{ value: '', disabled: false }], // 是否為預防接種合約醫療院所
    isPreventiveCareHosp: [{ value: '', disabled: false }], // 是否為兒童預防保健特約院所
    QualStartDate: [{ value: '', disabled: false }], // 醫院評鑑合格校期(起)
    QualEndDate: [{ value: '', disabled: false }], // 醫院評鑑合格校期(訖)
    CreateUser: [{ value: '', disabled: false }, Validators.required], // 建立人員
    CreateDT: [{ value: '', disabled: false }, Validators.required], // 建立時間
    ModifyUser: [{ value: '', disabled: false }, Validators.required], // 最後異動人員
    ModifyDT: [{ value: '', disabled: false }, Validators.required], // 最後異動時間
    //以下未處理
    

    
    
    
    


  });

  livingAreaCode_list: any = [];
  // regAreaCode_list: any = [];

  // p1_hosp_city_area_b_list: any = [];
  // p1_hosp_code_list: any = [];
  // p1_childDoc_list: any = [];

  // p2_hosp_city_area_b_list: any = [];
  // p2_hosp_code_list: any = [];
  // p2_childDoc_list: any = [];

  // p3_hosp_city_area_b_list: any = [];
  // p3_hosp_code_list: any = [];
  // p3_childDoc_list: any = [];

  // appli_hosp_city_area_b_list: any = [];
  // appli_hosp_code_list: any = [];
  // appli_childDoc_list: any = [];

  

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

  // search_match_hosp_code(city: string, area: string, role: string = '2') {
  //   const data_import = {
  //     cityCode: city,
  //     areaCode: area,
  //     roleCode: role,
  //   };

  //   return new Promise((resolve, reject) => {
  //     this.commonApiService.get_hosp_list(data_import).subscribe(
  //       (response: any) => {
  //         resolve(response);
  //       },
  //       (error) => {
  //         console.error('Hospital search error:', error);
  //         resolve([])
  //       }
  //     );
  //   })
  // }

  // search_appli_hosp_code(role: string = '2') {
  //   const data_import = {
  //     cityCode: this.parentApplyForm.controls['appli_hosp_city_area_a'].value,
  //     areaCode: this.parentApplyForm.controls['appli_hosp_city_area_b'].value,
  //     roleCode: role,
  //   };

  //   this.commonApiService.get_hosp_list(data_import).subscribe(
  //     (response: any) => {
  //       this.appli_hosp_code_list = response; // 將查詢結果賦值到 data 中，顯示在表格內
  //     },
  //     (error) => {
  //       console.error('查詢失敗:', error);
  //     }
  //   );
  // }

  // search_match_hosp_doc(hosp: string) {
  //   const data_import = {
  //     hosp_code: hosp
  //   };

  //   return new Promise((resolve, reject) => {
  //     this.commonApiService.get_hosp_doc(data_import).subscribe(
  //       (response: any) => {
  //         resolve(response);
  //       },
  //       (error) => {
  //         console.error('Doctor search error:', error);
  //         resolve([])
  //       }
  //     );
  //   })
  // }

  // search_account_list(organSno: number): Promise<any> {
  //   const data_import = {
  //     OrganSno: organSno,
  //   };
  
  //   return new Promise((resolve, reject) => {
  //     this.commonApiService.get_account_list(data_import).subscribe(
  //       (response: any) => {
  //         resolve(response); // 將查詢結果返回給調用者
  //       },
  //       (error) => {
  //         console.error('查詢失敗:', error);
  //         reject(error); // 返回錯誤給調用者
  //       }
  //     );
  //   });
  // }

  async onAcceptCase() {
    // 送出前顯示確認對話框
    const result = await this.sweetAlertService.showConfirm(
      '發信確認',
      '請問是否需要補發"申請成功"信件給家長?'
    );
  
    const form_values = this.parentApplyForm.getRawValue();
    const requestData = { ...form_values };
    requestData['unit_id'] = 0; //用來判斷系統管理員身分
  
    if (this.parentApplyForm.valid) {
      this.loadingService.OpenLoading();
      
      try {
        // 更新資料
        await this.parentApplyService.hosp_update(requestData).toPromise();
        
        // 只有在用戶選擇"是"時才發送郵件
        if (result.isConfirmed) {
          try {
            await this.sendEmail(requestData);
            await this.sweetAlertService.showSuccess('郵件發送成功');
          } catch (err) {
            const errorMessage = err instanceof Error 
              ? err.message 
              : '發送過程中發生未知錯誤';
            await this.sweetAlertService.showError(`郵件發送失敗: ${errorMessage}`);
          }
        }
        
        // 最後才進行頁面跳轉
        await this.sweetAlertService.showSuccess('資料變更完成');
        this.router.navigateByUrl('/parentsapplyAdmin');
        
      } catch (err) {
        console.error('更新失敗:', err);
        const errorMessage = err instanceof Error 
          ? err.message 
          : '更新過程中發生未知錯誤';
        await this.sweetAlertService.showError(`資料更新失敗: ${errorMessage}`);
      } finally {
        this.loadingService.CloseLoading();
      }
    }
  }

  back() {
    this.router.navigateByUrl('/parentsapplyAdmin');
  }

  toggleHospStatus() {
    this.OrganStatus = this.OrganStatus === 'ON' ? 'OFF' : 'ON';
  } 

  async sendEmail(requestData: any): Promise<void> {
    return new Promise((resolve, reject) => {
      this.http.post('/admin/api/verification/sendemail', {
        email: requestData.contactEmail,      // 使用最新修改的值
        ContacCaseNO: requestData.ContacCaseNO,
        UserType: 'FinishToParent',
        HospName: null,
        ListContent: null,
        StartDate: null,
        EndDate: null,
      }).subscribe({
        next: () => resolve(),
        error: (error) => {
          console.error('Email寄送失敗 (To Parent)', error);
          reject('Email寄送失敗，請確認聯絡人信箱是否正確');
        }
      });
    });
  }
}