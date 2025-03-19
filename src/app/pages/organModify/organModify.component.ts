import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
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
import { OrganService } from '../../providers/services/organ.service';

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

  organName: string | null = null;
  organCode: string | null = null;

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  OrganLevel_list = [];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private activatedRoute: ActivatedRoute,
    private route: ActivatedRoute,
    private router: Router,
    private parentApplyService: ParentApplyService,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private sweetAlertService: SweetAlertService,
    private organService: OrganService
  ) {

    let param: any = {};
    param = router.getCurrentNavigation()?.extras.state ?? {};
    this.Page_Param = param;
  }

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
        this.selectedTab = this.ori_data.OrganRole;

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

    console.log('organstatus:', this.Form.get('OrganStatus'))

    // 2. 處理特定字段的邏輯，如城市和區域的關聯
    if (this.ori_data.OrganCityCode) {
      this.OrganAreaCode_list = this.cityAreaB.filter(
        (option1: any) => option1.areaCode.slice(0, 2) === this.ori_data.OrganCityCode
      );
    }
  }

  form_change() {
    this.Form.get('OrganCityCode').valueChanges.subscribe((option: any) => {
      this.OrganAreaCode_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
    });
  }

  Form: any = this.fb.group({
    UserName: [{ value: '', disabled: false }, Validators.required], // 帳號
    Website: [{ value: '', disabled: false }, Validators.required], // 縣市網站連結

    OrganCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構代碼
    OrganName: [{ value: '', disabled: false }, Validators.required], // 醫事機構名稱
    OrganShortName: [{ value: '', disabled: false }, Validators.required], // 醫事機構簡稱
    OrganTel: [{ value: '', disabled: false }, Validators.required], // 醫事機構電話
    OrganContactEmail: [{ value: '', disabled: false }, [Validators.required, Validators.email]], //醫事機構信箱
    OrganCityCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構城市
    OrganAreaCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構區域
    OrganAddress: [{ value: '', disabled: false }, Validators.required], // 醫事機構詳細地址
    OrganStatus: [{ value: '', disabled: false }, [Validators.required]], // 醫事機構狀態
    ContactName: [{ value: '', disabled: false }, [Validators.required]], // 聯絡人姓名
    ContactJobTitle: [{ value: '', disabled: false }, Validators.required], // 聯絡人職稱
    OrganContactTel: [{ value: '', disabled: false }, [Validators.required]], // 聯絡人電話
    IsMedicalInstitutionMail: [{ value: '', disabled: false }, [Validators.required, Validators.email]], // 聯絡人信箱    
    OrganLevel: [{ value: '', disabled: false }, [Validators.required]], // 醫療院所層級
    OwnerPName: [{ value: '', disabled: false }], // 負責人姓名
    PreCancel: [{ value: true, disabled: false }], // 是否為預防接種合約醫療院所
    PreProcess: [{ value: true, disabled: false }], // 是否為兒童預防保健特約院所
    QualStartDate: [{ value: '', disabled: false }], // 醫院評鑑合格校期(起)
    QualEndDate: [{ value: '', disabled: false }], // 醫院評鑑合格校期(訖)
    CreateUser: [{ value: '', disabled: false }, Validators.required], // 建立人員帳號
    CreateDT: [{ value: '', disabled: false }, Validators.required], // 建立時間
    ModifyUser: [{ value: '', disabled: false }, Validators.required], // 最後異動人員帳號
    ModifyDT: [{ value: '', disabled: false }, Validators.required], // 最後異動時間
    CreateUserName: [{ value: '', disabled: false }, Validators.required], // 建立人員姓名
    ModifyUserName: [{ value: '', disabled: false }, Validators.required], // 最後異動人員姓名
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
    // 送出前顯示確認對話框
    const result = await this.sweetAlertService.showConfirm(
      '發信確認',
      '請問是否需要補發"申請成功"信件給家長?'
    );

    const form_values = this.Form.getRawValue();
    const requestData = { ...form_values };
    requestData['unit_id'] = 0; //用來判斷系統管理員身分

    if (this.Form.valid) {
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
    } else if (currentStatus === 'N') {
      newStatus = 'L';
    } else {
      newStatus = 'Y';
    }

    this.Form.patchValue({ OrganStatus: newStatus });
  }

  getOrganStatusLabel(status: string): string {
    switch (status) {
      case 'Y': return '啟用';
      case 'N': return '停用';
      case 'L': return '鎖定';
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