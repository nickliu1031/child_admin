import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../auth/auth.service';
import { CommonApiService } from '../../providers/services/common-api.service';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { CityArea } from '../../../models/city-area.model';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { LoadingService } from '../../providers/services/loading.service';
import { AccountService } from '../../providers/services/account.service'
import { firstValueFrom } from 'rxjs';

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
  selector: 'app-parents-applycontent',
  templateUrl: './parents-applycontent.component.html',
  styleUrl: './parents-applycontent.component.scss',
})
export class ParentsApplycontentComponent implements OnInit {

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
  showRejectionReason: boolean = false; // 控制拒絕原因表單顯示

  livingAreaCode_list: any = [];
  regAreaCode_list: any = [];

  hosp_city_area_b_list: any = [];
  hosp_code_list: any = [];
  childDoc_list: any = [];

  dbdoctor: any = {};
  user_obj: any = {};

  // 定義下拉選單選項**
  rejectionReasonOptions = [
    { value: '收案員額已滿', label: '收案員額已滿' },
    { value: '其他', label: '其他' },
  ];

  caseAcceptListRepository: any;
  caseAcceptList: any;
  priorityList: any;


  constructor(
    private appInitializationService: AppInitializationService,
    private fb: FormBuilder,
    private http: HttpClient,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private parentApplyService: ParentApplyService,
    private loadingService: LoadingService,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private accountService: AccountService,
  ) {
    let param: any = {};
    param = router.getCurrentNavigation()?.extras.state ?? {};
    this.Page_Param = param;
  }

  start = false;
  ori_data_save: any;

  //#region 初始化
  async ngOnInit(): Promise<void> {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();

      this.dbdoctor = this.accountService.getBdDoctor();

      await Promise.all([
        this.get_code_id('RELATION_TYPE'),
        this.get_code_id('ApplyJoinContact_Nationality'),
        this.get_city_area_code()
      ]);

      this.ori_data = await this.get_data();
      this.ori_data_save = { ...this.ori_data };

      await this.form_item_init();
      this.form_change()
    });

    // 監聽下拉選單的變化
    this.parentApplyForm.get('newRejectionReason')!.valueChanges.subscribe((value: string) => {
      if (value === '收案員額已滿') {
        this.parentApplyForm.patchValue({ newRejectionReasonDesc: value });
      } else {
        this.parentApplyForm.patchValue({ newRejectionReasonDesc: '' });
      }
    });
  }
  //#endregion

  //#region 獲取資料
  async get_data() {
    const user = this.authService.get_usr_obj();

    let data_import: any = {
      caseNumber: this.Page_Param.ContacCaseNO,
      caseAcceptListId: this.Page_Param.caseAcceptListId,
      ProcessUnit: user.ProcessUnit,
    };

    if (user.role_type === '7') {
      data_import.hospCode = this.dbdoctor.docOrganCode;
    } else {
      data_import.hospCode = user.userHospcode;
    }

    return new Promise((resolve, reject) => {
      this.parentApplyService.findhosp(data_import).subscribe(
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
  //#endregion

  //#region 欄位初始化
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

        if (!(['newRejectionReason', 'newRejectionReasonDesc'].includes(key.toString()))) {
          this.parentApplyForm.controls[key].disable();
        }
      }

      if (key === 'livingCityCode') {
        this.livingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      }

      if (key === 'regCityCode') {
        this.regAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      }


      if (key === 'hosp_city_area_a') {
        this.hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === item);
      }
      if (this.parentApplyForm.get('hosp_city_area_a').value && this.parentApplyForm.get('hosp_city_area_b').value) {
        if (!this.hosp_code_list.length) {
          this.hosp_code_list = await this.search_match_hosp_code(this.parentApplyForm.get('hosp_city_area_a').value, this.parentApplyForm.get('hosp_city_area_b').value);
        }
      }
      if (this.parentApplyForm.get('hosp_city_area_a').value && this.parentApplyForm.get('hosp_city_area_b').value && this.parentApplyForm.get('hosp_code').value) {
        if (!this.childDoc_list.length)
          this.childDoc_list = await this.search_match_hosp_doc(this.parentApplyForm.get('hosp_code').value);
      }
    }
  }
  //#endregion

  //#region 欄位訂閱
  form_change() {
    this.parentApplyForm.get('livingCityCode').valueChanges.subscribe((option: any) => {
      this.livingAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.parentApplyForm.controls['livingAreaCode'].setValue('')
    });
    this.parentApplyForm.get('regCityCode').valueChanges.subscribe((option: any) => {
      this.regAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.parentApplyForm.controls['regAreaCode'].setValue('')
    });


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

    this.parentApplyForm.get('hosp_city_area_a').valueChanges.subscribe((option: any) => {
      const hosp_city_area_a = this.parentApplyForm.controls['hosp_city_area_a'].value;
      const hosp_city_area_b = this.parentApplyForm.controls['hosp_city_area_b'].value;

      if (hosp_city_area_a && hosp_city_area_b) {
        this.search_match_hosp_code(hosp_city_area_a, hosp_city_area_b);
      }
    });
    this.parentApplyForm.get('hosp_city_area_b').valueChanges.subscribe((option: any) => {
      const hosp_city_area_a = this.parentApplyForm.controls['hosp_city_area_a'].value;
      const hosp_city_area_b = this.parentApplyForm.controls['hosp_city_area_b'].value;

      if (hosp_city_area_a && hosp_city_area_b) {
        this.search_match_hosp_code(hosp_city_area_a, hosp_city_area_b);
      }
    });

    this.parentApplyForm.get('hosp_code').valueChanges.subscribe(async (option: any) => {
      const hosp_code = this.parentApplyForm.controls['hosp_code'].value;
      if (hosp_code) {
        this.childDoc_list = await this.search_match_hosp_doc(hosp_code);
      }
    });
  }
  //#endregion

  //#region 欄位定義
  parentApplyForm: any = this.fb.group({
    ContacCaseNO: ['', Validators.required], // 預設案件編號
    CaseAcceptListId: [null], // 預設caseAcceptListId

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
    application_status: ['', Validators.required], // 媒合狀態
    application_status_desc: ['', Validators.required], // 媒合狀態描述
    rejectionReasonDesc: ['', Validators.maxLength(4000)], // 未能同意收案原因

    newRejectionReason: [''], // 不收案原因，初始為空
    newRejectionReasonDesc: ['', Validators.maxLength(4000)], // 未能同意收案原因
  });
  //#endregion

  //#region 查詢功能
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
          resolve([])
        }
      );
    })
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

  search_match_bureau_code(city: string, area: string, role: string): Promise<any> {
    const data_import = {
      cityCode: city,
      areaCode: area,
      roleCode: role,
    };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_hosp_list(data_import).subscribe(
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
  //#endregion

  //#region 按鈕功能
  async onAcceptCase() {
    if (this.parentApplyForm.valid) {
      this.loadingService.OpenLoading();

      const form_values = this.parentApplyForm.getRawValue();
      const requestData = { ...form_values, application_status: '3' };
      try {
        // 重新查詢案件資料
        const caseData: any = await firstValueFrom(
          this.parentApplyService.findhosp({
            ContacCaseNO: form_values.ContacCaseNO,
            caseAcceptListId: this.ori_data.CaseAcceptListId
          })
        );
        const hospName = caseData.object[0]?.hosp_name;

        this.parentApplyService.hosp_update(requestData).subscribe({
          next: async (response: any) => {
            // 呼叫後端 API 寄送完成信 (To 家長)
            if (form_values.contactEmail && form_values.ContacCaseNO) {
              this.http.post('/admin/api/verification/sendemail', {
                email: form_values.contactEmail,
                ContacCaseNO: form_values.ContacCaseNO,
                UserType: 'AgreeToParent',
                HospName: hospName,
                ListContent: null,
                StartDate: null,
                EndDate: null,
              }).subscribe({
                next: () => {
                  this.router.navigateByUrl('/parentsapply');
                },
                error: (emailError) => {
                  console.error('信件寄送失敗', emailError);
                  alert('信件寄送失敗，但已完成狀態更新。');
                  this.router.navigateByUrl('/parentsapply');
                },
                complete: () => {
                  this.loadingService.CloseLoading(); // 確保在此關閉 loading
                }
              });
            }

            // 呼叫後端 API 寄送完成信 (To 衛生局)
            try {
              if (this.ori_data_save.OldCaseId) {
                interface OldCaseResponse {
                  success: boolean;
                  message: string;
                  object: Array<{
                    KidsHopsName: string;
                  }>;
                }
                const oldCaseResponse: OldCaseResponse = await firstValueFrom(
                  this.http.post<OldCaseResponse>(
                    '/admin/api/applyjoincontact/findOldCase',
                    {
                      OldCaseID: this.ori_data_save.OldCaseId
                    }
                  )
                );

                const oldCaseHosp = oldCaseResponse?.object?.[0]?.KidsHopsName || '';

                if (oldCaseHosp && this.ori_data_save.CaseType === '2') {
                  // 取得所有衛生局 Code
                  const bureauCityCode = requestData.hosp_city_area_a
                  const hospbureauObj: any = await this.search_match_bureau_code(bureauCityCode, '', '1');
                  const bureau_name = hospbureauObj[0].OrganName;

                  // 取得所有衛生局 email
                  const account_list: any = await this.search_account_list(hospbureauObj[0].OrganSno);
                  const bureauEmails = account_list.map((account: { email: any; }) => account.email);

                  // 先將資料整理成所需的格式
                  const listContent = [{
                    // ChildId: requestData.childId,
                    ContactName: requestData.contactName,
                    ContactTel: requestData.contactTel,
                    hospname: oldCaseHosp
                  }];

                  if (bureauEmails) {
                    this.http.post('/admin/api/verification/sendemail', {
                      email: bureauEmails,
                      ContacCaseNO: requestData.ContacCaseNO,
                      UserType: 'ChangeToBureau',
                      HospName: bureau_name,
                      ListContent: listContent,
                      StartDate: null,
                      EndDate: null,
                    }).subscribe({
                      error: (error) => {
                        console.error('Email寄送失敗 (To 衛生局)', error);
                      },
                      complete: () => {
                        this.loadingService.CloseLoading(); // 確保在此關閉 loading
                      }
                    });
                  }
                  this.router.navigateByUrl('/parentsapply');
                  this.loadingService.CloseLoading();
                };
              }
            } catch (error) {
              console.error('查詢舊案件資料失敗:', error);
              this.loadingService.CloseLoading();
            }
          },
          error: (error) => {
            console.error('更新狀態失敗:', error);
            this.loadingService.CloseLoading();
          },
          complete: () => {
            this.loadingService.CloseLoading(); // 確保在此關閉 loading
          }
        });
      } catch (error) {
        console.error('查詢案件資料失敗:', error);
        this.loadingService.CloseLoading();
      }
    }
  }

  onRejectCase() {
    // 顯示不收案原因表單
    this.showRejectionReason = true;

    // 設置 newRejectionReason 欄位為必填
    this.parentApplyForm.controls['newRejectionReason'].setValidators([Validators.required]);
    this.parentApplyForm.controls['newRejectionReason'].updateValueAndValidity();

    // 設置 newRejectionReasonDesc 欄位為必填
    this.parentApplyForm.controls['newRejectionReasonDesc'].setValidators([Validators.required]);
    this.parentApplyForm.controls['newRejectionReasonDesc'].updateValueAndValidity();
  }

  back() {
    this.router.navigateByUrl('/parentsapply');
  }

  // 提交不收案原因
  async onSubmitRejectionReason() {
    // 開啟 loading
    this.loadingService.OpenLoading();

    const form_values = this.parentApplyForm.getRawValue();

    // 修改欄位值
    form_values.application_status = '4';  // 媒合狀態 CASE_ACCEPT_LIST_STATUS
    form_values.useraccount = this.authService.get_usr_obj().useraccount;

    try {
      // 取得所有衛生局 Code
      const hospbureauObj: any = await this.search_match_bureau_code(form_values.livingCityCode, '', '1'); // OrganRole: 1.衛生局 2.醫療院所
      const bureau_name = hospbureauObj[0].OrganName;

      // 取得所有衛生局 Email
      const account_list: any = await this.search_account_list(hospbureauObj[0].OrganSno);
      const bureauEmails = account_list.map((account: { email: any; }) => account.email);

      if (this.parentApplyForm.valid) {
        // 呼叫 API，傳遞單一物件
        const searchParams = {
          ContacCaseNO: form_values.ContacCaseNO,
          hosp_code: form_values.hosp_code,
          childDoc: form_values.childDoc,
        };

        this.parentApplyService.nextHosp(searchParams).subscribe({
          next: (nextHospResponse: any) => {
            // 先檢查回應狀態
            if (nextHospResponse.status === 'error') {
              // 如果沒有下一順位醫院，直接呼叫 hosp_update API
              this.parentApplyService.hosp_update(form_values).subscribe({
                next: (response: any) => {
                  // 先將資料整理成所需的格式
                  let listContent = [{
                    ContacCaseNO: form_values.ContacCaseNO,
                    ContactName: form_values.contactName
                  }];

                  // 呼叫後端 API 寄送媒合通知信 (To 衛生局)
                  this.http.post('/admin/api/verification/sendemail', {
                    email: bureauEmails,
                    ContacCaseNO: null,
                    UserType: 'NonAgreeToBureau',
                    HospName: bureau_name,
                    ListContent: listContent,
                    StartDate: null,
                    EndDate: null,
                  }).subscribe({
                    error: (error) => {
                      console.error('Email寄送失敗 (To 衛生局)', error);
                    }
                  });
                  this.router.navigateByUrl('/parentsapply');
                  this.loadingService.CloseLoading();
                },
                error: (error: any) => {
                  console.error('提交不收案原因失敗:', error);
                  alert('提交失敗，請稍後再試');
                  this.loadingService.CloseLoading();
                }
              });
              return;
            }

            // 如果有下一順位醫院，才執行寄信
            let listContent = [{
              ContacCaseNO: form_values.ContacCaseNO,
              DoctorName: nextHospResponse.data.account.C_NAME
            }];

            if (nextHospResponse.data && nextHospResponse.data.account) {
              this.http.post('/admin/api/verification/sendemail', {
                email: nextHospResponse.data.account.EMAIL,
                ContacCaseNO: form_values.ContacCaseNO,
                UserType: 'FinishToHosp',
                HospName: null,
                ListContent: listContent,
                StartDate: null,
                EndDate: null,
              }).subscribe({
                next: () => {
                  this.router.navigateByUrl('/parentsapply');
                },
                error: (emailError) => {
                  console.error('信件寄送失敗', emailError);
                  alert('信件寄送失敗，但已完成狀態更新。');
                  this.router.navigateByUrl('/parentsapply');
                },
                complete: () => {
                  this.loadingService.CloseLoading();
                }
              });
            }

            // 繼續呼叫 hosp_update API
            this.parentApplyService.hosp_update(form_values).subscribe({
              next: () => {
                this.router.navigateByUrl('/parentsapply');
              },
              error: (error: any) => {
                console.error('提交不收案原因失敗:', error);
                alert('提交失敗，請稍後再試');
              },
              complete: () => {
                this.loadingService.CloseLoading();
              }
            });
          },
          error: (error: any) => {
            console.error('查詢下一順位醫院失敗:', error);
            alert('查詢失敗，請稍後再試');
            this.loadingService.CloseLoading();
          }
        });
      }
    } catch (error) {
      console.error('處理過程中發生錯誤:', error);
      alert('處理過程中發生錯誤，請稍後再試');
      this.loadingService.CloseLoading();
    }
  }

  close_RejectionReason() {
    this.showRejectionReason = false;

    const reasonCtrl = this.parentApplyForm.controls['newRejectionReason'];
    const descCtrl = this.parentApplyForm.controls['newRejectionReasonDesc'];

    reasonCtrl.clearValidators();  // ✅ 清除驗證器
    reasonCtrl.setValue('');
    reasonCtrl.updateValueAndValidity(); // ✅ 更新狀態

    descCtrl.clearValidators();  // 同上
    descCtrl.setValue('');
    descCtrl.updateValueAndValidity();
  }
  //#endregion
}
