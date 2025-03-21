import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl, AbstractControl } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CityArea } from '../../../models/city-area.model';
import { AuthService } from '../auth/auth.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingService } from '../../providers/services/loading.service';
import { finalize } from 'rxjs/operators';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { OrganService } from '../../providers/services/organ.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-organModify',
  templateUrl: './organModify.component.html',
  styleUrl: './organModify.component.scss',
})
export class OrganModifyComponent implements OnInit {
  Page_Param: any;
  ori_data: any;

  // 編輯版面頁簽
  selectedTab: string = '';

  user_obj: any;
  mode: string = '';

  organName: string | null = null;
  organCode: string | null = null;

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  OrganLevel_list = [];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private parentApplyService: ParentApplyService,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private sweetAlertService: SweetAlertService,
    private organService: OrganService
  ) { }

  start = false;
  ori_data_save: any;


  //頁數切換功能
  data: any[] = [];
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

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }


  async ngOnInit(): Promise<void> {
    this.route.queryParams.subscribe(params => {
      this.mode = params['mode'] || 'edit'; // 預設為編輯模式
    });

    // 從 localStorage 取得 OrganName 和 OrganCode
    this.organName = this.organService.getOrganName();
    this.organCode = this.organService.getOrganCode();

    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        this.start = true;

        // 先取得所有基礎資料
        await Promise.all([
          this.get_code_id('ORGAN_LEVEL'),
          this.get_city_area_code()
        ]);



        // 取得表單資料
        this.ori_data = await this.get_data();

        // 保留原始資料
        this.ori_data_save = { ...this.ori_data };

        // 選擇要開啟的[編輯頁面]
        this.getSelectedTab().then(tab => {
          this.selectedTab = tab ?? '';  // 確保不會是 null
        });

        // 初始化表單
        await this.form_item_init();

        // 設定表單監聽
        this.form_change();

      } catch (error) {
        console.error('Error during initialization:', error);
      }
    });
  }

  async get_data() {
    const OrganName = this.organService.getOrganName();
    const OrganCode = this.organService.getOrganCode();

    // 檢查 OrganName 是否為空或 undefined
    if (!OrganName) {
      return Promise.resolve({}); // 直接回傳空物件
    }

    const data_import: any = { OrganName, OrganCode };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_organ_list_by(data_import).subscribe(
        (response: any[]) => { // 直接將 response 視為陣列
          if (Array.isArray(response) && response.length > 0) {
            resolve(response[0]); // 取第一個元素
          } else {
            resolve({}); // 回傳空物件
          }
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  async form_item_init() {
    if (!this.ori_data) {
      return;
    }

    // 1. 先使用 patchValue 來更新整個表單
    this.Form.patchValue(this.ori_data, { emitEvent: false });

    // 2. 處理特定字段的邏輯，如城市和區域的關聯
    if (this.ori_data.OrganCityCode) {
      this.OrganAreaCode_list = this.cityAreaB.filter(
        (option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.OrganCityCode
      );
    }
  }

  getSelectedTab() {
    // 取得登入資訊
    return this.authService.get_storage_usr().then(() => {
      this.user_obj = this.authService.get_usr_obj();

      // 確保 user_obj 存在再進行判斷
      if (!this.user_obj || this.user_obj.ProcessUnit === undefined) {
        console.error("user_obj 未定義或 ProcessUnit 缺失");
        return null;
      }

      // 設定 selectedTab
      if (this.user_obj.ProcessUnit === '0') {
        this.selectedTab = '1';
      } else if (this.user_obj.ProcessUnit === '1' || this.user_obj.ProcessUnit === '2') {
        this.selectedTab = '2';
      }

      return this.selectedTab;
    }).catch(error => {
      console.error("取得使用者資訊時發生錯誤：", error);
      return null;
    });
  }


  form_change() {
    this.Form.get('OrganCityCode').valueChanges.subscribe((option: any) => {
      this.OrganAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    });
  }

  Form: any = this.fb.group({
    // 必填欄位
    OrganCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構代碼
    OrganName: [{ value: '', disabled: false }, Validators.required], // 醫事機構名稱
    OrganShortName: [{ value: '', disabled: false }, Validators.required], // 醫事機構簡稱
    OrganTel: [{ value: '', disabled: false }, Validators.required], // 醫事機構電話
    OrganContactEmail: [{ value: '', disabled: false }, [Validators.required, Validators.email]], //醫事機構信箱
    OrganCityCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構城市
    OrganAreaCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構區域
    OrganAddress: [{ value: '', disabled: false }, Validators.required], // 醫事機構詳細地址
    OrganStatus: [{ value: 'Y', disabled: false }, [Validators.required]], // 醫事機構狀態
    ContactName: [{ value: '', disabled: false }, [Validators.required]], // 聯絡人姓名
    ContactEmail: [{ value: '', disabled: false }, [Validators.required]], // 聯絡人姓名
    ContactJobTitle: [{ value: '', disabled: false }, Validators.required], // 聯絡人職稱
    OrganContactTel: [{ value: '', disabled: false }, [Validators.required]], // 聯絡人電話   
    OrganLevel: [{ value: '', disabled: false }, [Validators.required]], // 醫療院所層級
    // 非必填欄位
    UserName: [{ value: '', disabled: false }], // 帳號
    WebsiteLink: [{ value: '', disabled: false }], // 縣市網站連結
    OwnerPName: [{ value: '', disabled: false }], // 負責人姓名
    PreCancel: [{ value: true, disabled: false }], // 是否為預防接種合約醫療院所
    PreProcess: [{ value: true, disabled: false }], // 是否為兒童預防保健特約院所
    QualStartDate: [{ value: '', disabled: false }], // 醫院評鑑合格校期(起)
    QualEndDate: [{ value: '', disabled: false }], // 醫院評鑑合格校期(訖)
    CreateUser: [{ value: '', disabled: false }], // 建立人員帳號
    CreateDT: [{ value: '', disabled: false }], // 建立時間
    ModifyUser: [{ value: '', disabled: false }], // 最後異動人員帳號
    ModifyDT: [{ value: '', disabled: false }], // 最後異動時間
    CreateUserName: [{ value: '', disabled: false }], // 建立人員姓名
    ModifyUserName: [{ value: '', disabled: false }], // 最後異動人員姓名
  });

  OrganAreaCode_list: any = [];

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
            }
          });
          if (code_id === 'ORGAN_LEVEL') {
            this.OrganLevel_list = list;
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

  async onAcceptCase() {
    const formValues = this.Form.getRawValue();
    const requestData = { ...formValues };

    if (!this.Form.valid) {
      // // ✅ 標記所有欄位為 touched，讓 Angular 顯示錯誤
      // Object.keys(this.Form.controls).forEach(field => {
      //   const control = this.Form.get(field);
      //   control?.markAsTouched();
      // });

      // // ✅ 列出錯誤欄位
      // const invalidFields = Object.keys(this.Form.controls).filter(field =>
      //   this.Form.get(field)?.invalid
      // );

      // console.error('以下欄位驗證失敗:', invalidFields);
      await this.sweetAlertService.showError('請檢查必填欄位是否正確填寫');
      // return;
    }

    this.loadingService.OpenLoading();

    // 新增or變更 醫療院所
    if (requestData.OrganLevel) {
      requestData.OrganRole = '2'; 
      delete requestData.UserName;
      delete requestData.CreateUserName;
      delete requestData.ModifyUserName;
    // 新增or變更 衛生局
    } else {
      requestData.OrganRole = '1'; 
      delete requestData.CreateUserName;
      delete requestData.ModifyUserName;
    }

    let resultMessage: string = '操作成功';
    if (this.mode === 'add') {
      resultMessage = `醫事單位：${requestData.OrganCode} 已成功新增`;
    } else if (this.mode === 'edit') {
      resultMessage = `醫事單位：${requestData.OrganCode} 已成功變更`;
    }
    
    try {
      // 呼叫 API 儲存資料
      await firstValueFrom(this.organService.organ_update(requestData));

      // 顯示成功訊息
      await this.sweetAlertService.showSuccess(resultMessage);

      // 導向新的頁面
      this.router.navigateByUrl('/hospManagement');

    } catch (err) {
      console.error('更新失敗:', err);

      let errorMessage = '更新過程中發生未知錯誤';

      if (err instanceof Error) {
        errorMessage = err.message;
      } else if (err instanceof HttpErrorResponse) {
        // 後端可能返回錯誤訊息
        errorMessage = err.error?.message || `HTTP Error: ${err.status}`;
      } else if (typeof err === 'string') {
        errorMessage = err; // 若錯誤是字串，直接使用
      } else {
        errorMessage = JSON.stringify(err); // 若錯誤為物件，轉為字串
      }

      await this.sweetAlertService.showError(`資料更新失敗: ${errorMessage}`);
    } finally {
      this.loadingService.CloseLoading();
    }
  }


  back() {
    // 清空表單
    this.Form.reset();

    // 清空暫存資料
    this.ori_data = null;
    this.ori_data_save = null;
    this.data = [];

    // 導航回 /hospManagement
    this.router.navigateByUrl('/hospManagement');
  }

  toggleOrganStatus() {
    const currentStatus = this.Form.get('OrganStatus')?.value;


    let newStatus = 'Y'; // 預設切換為 Y
    if (currentStatus === 'Y') {
      newStatus = 'N';
    } else {
      newStatus = 'Y';
    }

    this.Form.patchValue({ OrganStatus: newStatus });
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