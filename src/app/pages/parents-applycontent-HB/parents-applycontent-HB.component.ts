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
  selector: 'app-parents-applycontent-HB',
  templateUrl: './parents-applycontent-HB.component.html',
  styleUrl: './parents-applycontent-HB.component.scss',
})
export class ParentsApplycontentHBComponent implements OnInit {
  // itemData: any;  // 用來儲存傳遞的資料
  // cityAreaA: CityArea[] = [];
  // cityAreaB: CityArea[] = []; // 儲存 AreaType='B' 的資料
  // filteredCityAreaB: CityArea[] = []; //AreaCode 篩選後的 AreaType='B' 的資料
  // transferlivingcitycode: string | null = null; // AreaType='A' 的 AreaCode
  // transferlivingareacode: string | null = null;
  // HospitalOrgan: HospitalOrgan[] = [];

  // navigation_state: any;

  // constructor(
  //   private router: Router,
  //   private fb: FormBuilder,
  //   private http: HttpClient,
  //   private parentApplyService: ParentApplyService,
  //   private changeDetectorRef: ChangeDetectorRef,
  //   private commonApiService: CommonApiService,
  //   private datePipe: DatePipe
  // ) {
  //   const currentNavigation = this.router.getCurrentNavigation();
  //   // this.navigation_state = this.router.getCurrentNavigation().extras.state['item'] || {};

  //   if (currentNavigation && currentNavigation.extras && currentNavigation.extras.state) {
  //    this.navigation_state = currentNavigation.extras.state['item'] || {};
  //   } else {
  //    this.navigation_state = {}; 
  //   }
  // }


  // applyForm: FormGroup = this.fb.group({
  //   createdt: [''],
  //   contaccaseno: [''],
  //   contactname: [''],
  //   contacttel: [''],
  //   kidsbd: [''],
  //   contactstatus: [''],
  //   processunit: [''],
  //   livingcitycode: [''],
  //   livingareacode: [''],
  //   kidshospscode: [''],
  //   kidshospsname: [''],
  //   transferlivingcitycode: [''],
  //   transferlivingareacode: [''],
  //   transferhospscode: [''],
  //   transferhospsemail: [''],
  //   transferhospsdt: [''],
  //   closereason: [''],
  //   kidspid: [''],
  //   contactnote: [''],
  // });;

  // ngOnInit(): void {
  //   // 呼叫 API 獲取 CityArea 清單
  //   this.commonApiService.getCityArea().subscribe(
  //     (data) => {
  //       // 將資料根據 AreaType 分為 A 和 B
  //       this.cityAreaA = data.filter((area: any) => area.areaType === 'A');
  //       this.cityAreaB = data.filter((area: any) => area.areaType === 'B');

  //       if (this.navigation_state) {
  //         const CreateDT_YYYYMMDD = this.datePipe.transform(this.navigation_state.CreateDT, 'yyyy-MM-dd')
  //         const KidsBD_YYYYMMDD = this.datePipe.transform(this.navigation_state.KidsBD, 'yyyy-MM-dd')

  //         this.onAreaTypeAChange(this.navigation_state.LivingCityCode)
  //         this.onAreaTypeBChange(this.navigation_state.LivingCityCode)
  //         this.onHospitalChange(this.navigation_state.LivingCityCode)

  //         // this.applyForm.patchValue({ transferlivingcitycode: this.navigation_state.LivingCityCode })

  //         this.applyForm.controls['transferlivingcitycode'].setValue(this.navigation_state.LivingCityCode);




  //         // 使用 patchValue 更新表單值
  //         this.applyForm.patchValue({
  //           createdt: [this.navigation_state.CreateDT || ''],
  //           contaccaseno: [this.navigation_state.ContacCaseNO || ''],
  //           contactname: [this.navigation_state.ContactName || ''],
  //           contacttel: [this.navigation_state.ContactTel || ''],
  //           kidsbd: [this.navigation_state.KidsBD || ''],
  //           contactstatus: [this.navigation_state.ContactStatus || ''],
  //           processunit: [this.navigation_state.ProcessUnit || ''],
  //           livingcitycode: [this.navigation_state.LivingCityCode || ''],
  //           livingareacode: [this.navigation_state.LivingAreaCode || ''],
  //           kidshospscode: [this.navigation_state.KidsHopsCode || ''],
  //           kidshospsname: [this.navigation_state.KidsHopsName || ''],
  //           transferlivingcitycode: [this.navigation_state.LivingCityCode || ''],
  //           transferlivingareacode: [this.navigation_state.LivingAreaCode || ''],
  //           transferhospscode: [this.navigation_state.TransferHospsCode || ''],
  //           transferhospsemail: [this.navigation_state.TransferHospsEmail || ''],
  //           transferhospsdt: [this.navigation_state.TransferHospsDT || ''],
  //           closereason: [this.navigation_state.CloseReason || ''],
  //           kidspid: [this.navigation_state.KidsPID || ''],
  //           contactnote: [this.navigation_state.ContactNote || ''],
  //         });

  //         this.changeDetectorRef.detectChanges();
  //       } else {
  //         // 如果沒有數據，可能需要其他處理邏輯
  //         console.log('無法獲取傳遞的數據');
  //       }

  //     },
  //     (error) => {
  //       console.error('Error fetching city area:', error);
  //     }
  //   );

  // }

  // ngAfterViewInit(): void {
  //   // 呼叫 API 獲取 CityArea 清單
  //   this.commonApiService.getCityArea().subscribe(
  //     (data) => {

  //       // 將資料根據 AreaType 分為 A 和 B
  //       this.cityAreaA = data.filter((area: any) => area.areaType === 'A');
  //       this.cityAreaB = data.filter((area: any) => area.areaType === 'B');

  //       if (this.navigation_state) {
  //         const CreateDT_YYYYMMDD = this.datePipe.transform(this.navigation_state.CreateDT, 'yyyy-MM-dd')
  //         const KidsBD_YYYYMMDD = this.datePipe.transform(this.navigation_state.KidsBD, 'yyyy-MM-dd')

  //         this.onAreaTypeAChange(this.navigation_state.LivingCityCode)
  //         // this.onAreaTypeBChange(this.navigation_state.LivingCityCode)
  //         // this.onHospitalChange(this.navigation_state.LivingCityCode)

  //         setTimeout(() => {
  //           // this.applyForm.controls['transferlivingcitycode'].setValue(this.navigation_state.LivingCityCode);

  //           // 使用 patchValue 更新表單值
  //           this.applyForm.patchValue({
  //             createdt: [CreateDT_YYYYMMDD || ''],
  //             contaccaseno: [this.navigation_state.ContacCaseNO || ''],
  //             contactname: [this.navigation_state.ContactName || ''],
  //             contacttel: [this.navigation_state.ContactTel || ''],
  //             kidsbd: [KidsBD_YYYYMMDD || ''],
  //             // contactstatus: [this.navigation_state.ContactStatus || ''],
  //             processunit: [this.navigation_state.ProcessUnit || ''],
  //             livingcitycode: [this.navigation_state.LivingCityCode || ''],
  //             livingareacode: [this.navigation_state.LivingAreaCode || ''],
  //             kidshospscode: [this.navigation_state.KidsHopsCode || ''],
  //             kidshospsname: [this.navigation_state.KidsHopsName || ''],
  //             transferlivingcitycode: [this.navigation_state.LivingCityCode || ''],
  //             transferlivingareacode: [this.navigation_state.LivingAreaCode || ''],
  //             transferhospscode: [this.navigation_state.TransferHospsCode || ''],
  //             transferhospsemail: [this.navigation_state.TransferHospsEmail || ''],
  //             transferhospsdt: [this.navigation_state.TransferHospsDT || ''],
  //             closereason: [this.navigation_state.CloseReason || ''],
  //             kidspid: [this.navigation_state.KidsPID || ''],
  //             contactnote: [this.navigation_state.ContactNote || ''],
  //           });
  //         }, 500);




  //       } else {
  //         // 如果沒有數據，可能需要其他處理邏輯
  //         console.log('無法獲取傳遞的數據');
  //       }

  //     },
  //     (error) => {
  //       console.error('Error fetching city area:', error);
  //     }
  //   );
  // }

  // // 處理表單提交
  // onSubmit() {
  //   if (this.applyForm.valid) {
  //     const formData = this.applyForm.value;
  //     const data = {
  //       ContactStatus: formData.contactstatus,
  //       ContactNote: formData.contactnote,
  //       CloseReason: formData.closereason,
  //       TransferHospsCode: formData.transferhospscode,
  //       TransferHospsName: formData.transferhospsname,
  //       ProcessUnit: formData.processunit,
  //       KidsPID: formData.kidspid,
  //     };

  //     // 
  //     this.http.post<{ ContacCaseNO: string }>(
  //       'http://localhost:3000/applyjoincontact/update',
  //       data
  //     ).subscribe(
  //       (response) => {
  //         const { ContacCaseNO } = response;

  //         // 顯示彈出訊息
  //         alert(`案件編號：${ContacCaseNO} 儲存完成!`);

  //       },
  //       (error) => {
  //         console.error('提交資料失敗', error);
  //         if (error.status === 400) {
  //           console.error('錯誤詳情:', error.error);
  //         }
  //       }
  //     );

  //   }
  // }

  // //當選擇第一層下拉選單 (AreaType='A') 的項目時執行
  // onAreaTypeAChange(event: any): void {
  //   // const target = event.target as HTMLSelectElement; // 將 EventTarget 轉型為 HTMLSelectElement
  //   const value = event;

  //   if (value) {
  //     // this.transferlivingcitycode = value;
  //     // this.applyForm.patchValue({ transferlivingcitycode: value });
  //     // 篩選符合的區域並顯示在 citySelectB
  //     this.filteredCityAreaB = this.cityAreaB.filter((area) =>
  //       area.areaCode.startsWith(value.substring(0, 2))
  //     );
  //     // this.applyForm.patchValue({ transferlivingcitycode: value });
  //   } else {
  //     // 重置相關選項和資料
  //     this.transferlivingcitycode = null;
  //     this.transferlivingareacode = null;
  //     this.filteredCityAreaB = [];
  //     this.HospitalOrgan = [];
  //     this.applyForm.patchValue({ transferlivingcitycode: null, transferlivingareacode: null, transferhospsname: null });
  //   }
  // }

  // onAreaTypeBChange(event: any): void {
  //   // const target = event.target as HTMLSelectElement;
  //   const value = event;

  //   if (value) {
  //     this.transferlivingareacode = value;
  //     this.applyForm.patchValue({ transferlivingareacode: value });
  //     // 呼叫 API 取得符合的 HospitalOrgan 資料
  //     this.commonApiService.getHospitalOrganByAreaCode(value).subscribe(
  //       (data: HospitalOrgan[]) => {
  //         this.HospitalOrgan = data; // 更新醫院機構列表，觸發 hospitalSelect 啟用
  //       },
  //       (error) => {
  //         console.error('Error fetching hospital organs:', error);
  //       }
  //     );
  //     this.applyForm.patchValue({ transferlivingareacode: value });
  //   } else {
  //     // 重置醫院機構資料
  //     this.transferlivingareacode = null;
  //     this.HospitalOrgan = [];
  //     this.applyForm.patchValue({ transferlivingareacode: null, transferhospsname: null });
  //   }
  // }


  // // 當選擇醫院機構時，更新表單值
  // onHospitalChange(event: any): void {
  //   // const target = event.target as HTMLSelectElement;
  //   // const value = target.value;
  //   // const selectedOrganCode = target.value;

  //   // const target = event.target as HTMLSelectElement;
  //   const value = event;
  //   const selectedOrganCode = event;

  //   //this.contactForm.patchValue({ kidsHopsCode: value || null });
  //   const selectedOrgan = this.HospitalOrgan.find(organ => organ.OrganCode === selectedOrganCode);

  //   // 設定選擇的 OrganCode 和 OrganName 到表單中
  //   if (selectedOrgan) {
  //     this.applyForm.patchValue({
  //       transferlivingareacode: selectedOrgan.OrganCode,
  //       transferhospsname: selectedOrgan.OrganName,
  //     });
  //   } else {
  //     // 如果沒有選擇或選擇清空，重置 transferlivingareacode 和 transferhospsname
  //     this.applyForm.patchValue({
  //       transferlivingareacode: null,
  //       transferhospsname: null,
  //     });
  //   }
  // }

  Page_Param: any;
  ori_data: any;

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
  ) {
    // {
    //   "ContacCaseNO": "240929P1411001",
    //     "CaseVerifyCode": "251623"
    // }
    let param: any = {};
    param = router.getCurrentNavigation()?.extras.state ?? {};
    this.Page_Param = param;
  }

  async ngOnInit(): Promise<void> {
    this.loadingService.OpenLoading();
    await Promise.all([
      this.get_code_id('RELATION_TYPE'),
      this.get_code_id('ApplyJoinContact_Nationality'),
      this.get_city_area_code()
    ]);

    this.ori_data = await this.get_data();

    await this.form_item_init();
    this.form_change()
    this.loadingService.CloseLoading();
  }

  async get_data() {
    const data_import: any = {
      ContacCaseNO: this.Page_Param.ContacCaseNO,
    };

    return new Promise((resolve, reject) => {
      this.parentApplyService.queryCase(data_import).subscribe(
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
        this.parentApplyForm.controls[key].setValue(item);

        if (!(['appli_hosp_city_area_a', 'appli_hosp_city_area_b', 'appli_hosp_code', 'appli_childDoc'].includes(key.toString()))) {
          this.parentApplyForm.controls[key].disable();
        }
      }

      if (key === 'livingCityCode') {
        this.livingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      }

      if (key === 'regCityCode') {
        this.regAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      }

      //#region 幼兒專責院所 項目初始
      if (key === 'hosp_city_area_a') {
        this.hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      }
      if (this.parentApplyForm.get('hosp_city_area_a').value && this.parentApplyForm.get('hosp_city_area_b').value) {
        if (!this.hosp_code_list.length) {
          await this.search_match_hosp_code();
        }
      }
      if (this.parentApplyForm.get('hosp_city_area_a').value && this.parentApplyForm.get('hosp_city_area_b').value && this.parentApplyForm.get('hosp_code').value) {
        if (!this.childDoc_list.length)
          this.childDoc_list = await this.search_match_hosp_doc(this.parentApplyForm.get('hosp_code').value);
      }
      //#endregion
    }
  }

  form_change() {
    this.parentApplyForm.get('livingCityCode').valueChanges.subscribe((option: any) => {
      this.livingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    });
    this.parentApplyForm.get('regCityCode').valueChanges.subscribe((option: any) => {
      this.regAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    });

    //#region 預約院所資訊

    //#region 觸發查詢 市、區內的院所
    this.parentApplyForm.get('hosp_city_area_a').valueChanges.subscribe((option: any) => {
      const hosp_city_area_a = this.parentApplyForm.controls['hosp_city_area_a'].value;
      const hosp_city_area_b = this.parentApplyForm.controls['hosp_city_area_b'].value;

      if (hosp_city_area_a && hosp_city_area_b) {
        this.search_match_hosp_code();
      }
    });

    this.parentApplyForm.get('hosp_city_area_b').valueChanges.subscribe((option: any) => {
      const hosp_city_area_a = this.parentApplyForm.controls['hosp_city_area_a'].value;
      const hosp_city_area_b = this.parentApplyForm.controls['hosp_city_area_b'].value;

      if (hosp_city_area_a && hosp_city_area_b) {
        this.search_match_hosp_code();
      }
    });
    //#endregion

    this.parentApplyForm.get('hosp_city_area_a').valueChanges.subscribe((option: any) => {
      this.hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.parentApplyForm.controls['hosp_city_area_b'].setValue('')
      this.parentApplyForm.controls['hosp_code'].setValue('')
      this.parentApplyForm.controls['childDoc'].setValue('')
    });
    this.parentApplyForm.get('hosp_city_area_b').valueChanges.subscribe((option: any) => {
      this.parentApplyForm.controls['hosp_code'].setValue('')
      this.parentApplyForm.controls['childDoc'].setValue('')
    });
    this.parentApplyForm.get('hosp_code').valueChanges.subscribe(async (option: any) => {
      const hosp_code = this.parentApplyForm.controls['hosp_code'].value;
      if (hosp_code) {
        this.childDoc_list = await this.search_match_hosp_doc(hosp_code);
      }
      this.parentApplyForm.controls['childDoc'].setValue('')
    });
    //#endregion 

    //#region 申請院所資訊
    //#region 觸發查詢 市、區內的院所
    this.parentApplyForm.get('appli_hosp_city_area_a').valueChanges.subscribe((option: any) => {
      const hosp_city_area_a = this.parentApplyForm.controls['appli_hosp_city_area_a'].value;
      const hosp_city_area_b = this.parentApplyForm.controls['appli_hosp_city_area_b'].value;

      if (hosp_city_area_a && hosp_city_area_b) {
        this.search_match_hosp_code();
      }
    });

    this.parentApplyForm.get('appli_hosp_city_area_b').valueChanges.subscribe((option: any) => {
      const hosp_city_area_a = this.parentApplyForm.controls['appli_hosp_city_area_a'].value;
      const hosp_city_area_b = this.parentApplyForm.controls['appli_hosp_city_area_b'].value;

      if (hosp_city_area_a && hosp_city_area_b) {
        this.search_appli_hosp_code();
      }
    });
    //#endregion

    this.parentApplyForm.get('appli_hosp_city_area_a').valueChanges.subscribe((option: any) => {
      this.appli_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.parentApplyForm.controls['appli_hosp_city_area_b'].setValue('')
      this.parentApplyForm.controls['appli_hosp_code'].setValue('')
      this.parentApplyForm.controls['appli_childDoc'].setValue('')
    });
    this.parentApplyForm.get('appli_hosp_city_area_b').valueChanges.subscribe((option: any) => {
      this.parentApplyForm.controls['appli_hosp_code'].setValue('')
      this.parentApplyForm.controls['appli_childDoc'].setValue('')
    });
    this.parentApplyForm.get('appli_hosp_code').valueChanges.subscribe(async (option: any) => {
      const hosp_code = this.parentApplyForm.controls['appli_hosp_code'].value;
      if (hosp_code) {
        this.appli_childDoc_list = await this.search_match_hosp_doc(hosp_code);
      }
      this.parentApplyForm.controls['appli_childDoc'].setValue('')
    });
    //#region 
  }

  parentApplyForm: any = this.fb.group({
    ContacCaseNO: ['', Validators.required], // 預設案件編號

    contactRelation: ['', [Validators.required]], //聯絡人關係
    contactName: ['', [Validators.required]], //聯絡人姓名
    momNationality: ['0', [Validators.required]], //媽媽身分證國籍
    momIdno: ['', [Validators.required]], //媽媽身分證字號
    contactTel: ['', [Validators.required]], //聯絡人手機
    contactEmail: ['', [Validators.required]], //聯絡人信箱
    isborn: [true, [Validators.required]], //是否出生

    childBornDate: ['', Validators.required], // 預產日期
    childName: ['', Validators.required], // 預設幼兒姓名
    childId: ['', Validators.required], // 預設幼兒身分證號碼
    childBirthDate: ['', Validators.required], // 預設幼兒出生日期
    parity: ['1', Validators.required], // 預設是否為多胞胎（否）
    parity_num: [0, Validators.required], // 預設同胎次序

    livingCityCode: [''], // 預設幼兒現居城市
    livingAreaCode: [''], // 預設幼兒現居區域
    livingAdress: ['', Validators.required], // 預設幼兒詳細地址

    regCityCode: [''], // 預設幼兒戶籍城市
    regAreaCode: [''], // 預設幼兒戶籍區域
    regAddress: [''], // 預設幼兒戶籍地址

    hosp_city_area_a: ['', Validators.required], // 幼兒專責院所 市
    hosp_city_area_b: ['', Validators.required], // 幼兒專責院所 區
    hosp_code: ['', Validators.required], // 幼兒專責院所
    childDoc: ['', Validators.required], // 幼兒專責醫師
    application_status: [''], // 申請狀態
    application_status_desc: ['', Validators.required], // 申請狀態描述
    rejectionReasonDesc: ['', Validators.maxLength(4000)], // 未能同意收案原因

    appli_hosp_city_area_a: ['', Validators.required], // 幼兒專責院所 市
    appli_hosp_city_area_b: ['', Validators.required], // 幼兒專責院所 區
    appli_hosp_code: ['', Validators.required], // 幼兒專責院所
    appli_childDoc: ['', Validators.required], // 幼兒專責醫師
  });

  livingAreaCode_list: any = [];
  regAreaCode_list: any = [];

  hosp_city_area_b_list: any = [];
  hosp_code_list = [];
  childDoc_list: any = [];

  appli_hosp_city_area_b_list: any = [];
  appli_hosp_code_list = [];
  appli_childDoc_list: any = [];

  get_city_area_code() {
    return new Promise((resolve, reject) => {
      this.commonApiService.getCityArea().subscribe(
        (data) => {
          this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
          this.cityAreaB = data.filter((options: any) => options.areaType === 'B');
          resolve('');
        },
        (error) => {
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

  search_match_hosp_code() {
    const data_import = {
      cityCode: this.parentApplyForm.controls['hosp_city_area_a'].value,
      areaCode: this.parentApplyForm.controls['hosp_city_area_b'].value
    };

    this.commonApiService.get_hosp_list(data_import).subscribe(
      (response: any) => {
        this.hosp_code_list = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  search_appli_hosp_code() {
    const data_import = {
      cityCode: this.parentApplyForm.controls['appli_hosp_city_area_a'].value,
      areaCode: this.parentApplyForm.controls['appli_hosp_city_area_b'].value
    };

    this.commonApiService.get_hosp_list(data_import).subscribe(
      (response: any) => {
        this.appli_hosp_code_list = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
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
          resolve([])
        }
      );
    })
  }

  onAcceptCase() {
    const form_values = this.parentApplyForm.getRawValue();
    form_values.application_status = '5'; 
    if (this.parentApplyForm.valid) {
      this.loadingService.OpenLoading();
      this.parentApplyService.hosp_update(form_values).pipe(
        finalize(() => {
          this.loadingService.CloseLoading();
        })
      ).subscribe(
        (response: any) => {
          this.router.navigateByUrl('/parentsapplyHB');
        },
        (error) => {
          console.error('查詢失敗:', error);
        }
      );
    }
  }

  back() {
    this.router.navigateByUrl('/parentsapplyHB');
  }
}
