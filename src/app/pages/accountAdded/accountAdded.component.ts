import { OrganManagementComponent } from './../organManagement/organManagement.component';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { AuthService } from '../auth/auth.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { LoadingService } from '../../providers/services/loading.service';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { AccountService } from '../../providers/services/account.service';
import { OrganService } from '../../providers/services/organ.service';
import { firstValueFrom } from 'rxjs';

interface CodeDtl {
  name: string;
  value: string;
}

interface OrganDtl {
  name: string;
  value: string;
  role: string;
  code: string;
}

@Component({
  selector: 'app-accountAdded',
  templateUrl: './accountAdded.component.html',
  styleUrl: './accountAdded.component.scss',
})
export class AccountAddedComponent implements OnInit {
  user_obj: any;
  ori_data: any;
  organData: any;
  accountData: any;

  selectedTab: string = '0';
  mode: string = '';
  AccountLabel: string = ''; // 動態控制帳號標題文字

  data: any = {};

  UserRoleType_list: CodeDtl[] = [];
  SpecialtyType_list: CodeDtl[] = [];
  filteredUserRoleList: CodeDtl[] = [];
  organ_list: OrganDtl[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private sweetAlertService: SweetAlertService,
    private accountService: AccountService,
    private organService: OrganService,
  ) {
  }

  //#region 初始化
  async ngOnInit(): Promise<void> {
    this.route.queryParams.subscribe(params => {
      this.mode = params['mode'] || 'edit'; // 預設為編輯模式
    });

    // 初始化登入用戶資料
    this.user_obj = this.authService.get_usr_obj();

    // 從 localStorage 取得資料
    this.accountData = this.accountService.getAccountInfo();
    this.organData = this.organService.getOrganInfo();


    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        this.loadingService.OpenLoading();
        const user = this.user_obj;


        // 先取得所有基礎資料
        await Promise.all([
          this.get_code_id('USER_ROLE_TYPE'),
          this.get_code_id('SPECIALTY_TYPE')
        ]);

        // 取得表單資料
        if (this.accountData) {
          this.ori_data = await this.get_data();
        }

        // 如果為空值的處理
        if (!this.ori_data) {
          if (user.roly_type === '') { }
        }

        // 設定表單監聽
        this.form_change();
        // this.filterUserRolesByPermission();

        // 初始化表單
        await this.form_item_init();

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
    unit_id: [{ value: null, disabled: false }, Validators.required], // 所屬單位
    role_type: [{ value: null, disabled: false }, Validators.required], // 使用者角色
    username: [{ value: '', disabled: false }, Validators.required], // 帳號
    c_name: [{ value: '', disabled: false }, Validators.required], // 姓名
    email: [{ value: '', disabled: false }, Validators.required], //電子信箱
    Specialty: [{ value: null, disabled: false }], // 專科別
    OtherSpecialty: [{ value: '', disabled: false }], // 專科別
    cellphone: [{ value: '', disabled: false }], // 聯絡電話
    SubSpecialty: [{ value: '', disabled: false }], // 次專科別
    status: [{ value: 'Y', disabled: false }, Validators.required], // 狀態
  });

  FromClear() {
    this.Form.patchValue({
      unit_id: null,
      role_type: null,
      username: '',
      c_name: '',
      email: '',
      Specialty: null,
      OtherSpecialty: '',
      cellphone: '',
      SubSpecialty: '',
      status: 'Y',
    });
  }

  async form_item_init() {
    const user = this.user_obj;

    // 獲取所屬單位清單
    this.organ_list = await this.get_organ_list();

    // 如果是新增帳號，就清除比表單資料
    if (this.mode === 'add') {

      const unit_id = user.unit_id;

      this.FromClear();
      if (user.role_type === '5') {
        this.Form.get('unit_id')?.setValue(unit_id);
        this.Form.get('unit_id')?.disable({ emitEvent: false });
      }

    } else if (this.mode === 'edit') {
      const patchData = {
        ...this.ori_data,
        Specialty: this.ori_data.Specialty?.toUpperCase() || null
      };

      // 先使用 patchValue 來更新整個表單
      // this.Form.patchValue(patchData, { emitEvent: false });
      this.Form.patchValue(patchData);

      // 欄位禁用
      // this.Form.get('username')?.disable();
      // this.Form.get('role_type')?.disable();
      // this.Form.get('username')?.disable({ emitEvent: false });
      // this.Form.get('role_type')?.disable({ emitEvent: false });
    }
  }

  form_change() {
    // 監聽 specialty 決定是否啟用 OtherSpecialty
    this.Form.get('Specialty')?.valueChanges.subscribe((option: any) => {
      if (option === '3') {
        this.Form.get('OtherSpecialty')?.enable();
      } else {
        this.Form.get('OtherSpecialty')?.disable();
        this.Form.get('OtherSpecialty')?.reset('');
      }
    });

    // 監聽所屬單位的選擇，將role取出
    this.Form.get('unit_id')?.valueChanges.subscribe((option: any) => {
      if (option !== null) {
        // 根據 unit_id 找到 organ_list 裡對應的項目
        const selectedOrgan = this.organ_list.find(item => item.value === option);

        if (selectedOrgan) {
          const organRole = selectedOrgan.role; // 取出 role (0,1,2)

          // 把 role 傳給過濾方法
          this.filterUserRolesByOrganRole(organRole);
        } else {
          // 如果沒找到，就清空角色選單
          this.filteredUserRoleList = [];
        }

        if (this.mode === 'add') {
          // 每次切換單位，建議清空已選擇的使用者角色
          this.Form.get('role_type')?.setValue(null);
        }
      } else {
        this.filteredUserRoleList = [];
        this.Form.get('role_type')?.setValue(null);
      }
    });

    // 監聽 role_type 設定 specialty、OtherSpecialty 的 validator 與 AccountLabel
    this.Form.get('role_type')?.valueChanges.subscribe((option: any) => {
      this.applySpecialtyValidators(option);
      this.setAccountLabel(option);
    });

    // 初始值處理（避免一開始沒進 if）
    const initialRoleType = this.Form.get('role_type')?.value;
    this.applySpecialtyValidators(initialRoleType);
    this.setAccountLabel(initialRoleType);

  }

  // 監聽'專科別'欄位
  private applySpecialtyValidators(option: any): void {
    const specialty = this.Form.get('Specialty');
    const otherSpecialty = this.Form.get('OtherSpecialty');

    if (option === '6') {
      specialty?.setValidators([Validators.required]);
      otherSpecialty?.setValidators([Validators.required]);
    } else {
      specialty?.clearValidators();
      otherSpecialty?.clearValidators();
    }

    specialty?.updateValueAndValidity();
    otherSpecialty?.updateValueAndValidity();
  }

  // 根據 RoleType 決定對應文字
  private setAccountLabel(roleType: string): void {
    if (roleType === '6') {
      this.AccountLabel = '＊醫師證號(帳號)';
    } else if (roleType === '7') {
      this.AccountLabel = '＊電子信箱(帳號)';
    } else {
      this.AccountLabel = '＊帳號';
    }
  }

  // 使用者角色清單過濾
  private filterUserRolesByOrganRole(organRole: string): void {
    const fullList = this.UserRoleType_list; // 所有的使用者角色清單
    const user = this.user_obj

    if (this.mode === 'add') {
      switch (organRole) {
        case '0':
          this.filteredUserRoleList = fullList.filter(item => ['1', '2'].includes(item.value));
          break;
        case '1':
          if (user.role_type === '3') {
            this.filteredUserRoleList = fullList.filter(item => ['4'].includes(item.value));
          } else if (user.role_type === '1' || user.role_type === '2') {
            this.filteredUserRoleList = fullList.filter(item => ['3', '4'].includes(item.value));
          }
          break;
        case '2':
          if (user.role_type === '3') {
            this.filteredUserRoleList = fullList.filter(item => ['5', '6'].includes(item.value));
          } else if (user.role_type === '4') {
            this.filteredUserRoleList = fullList.filter(item => ['5', '6'].includes(item.value));
          } else if (user.role_type === '5') {
            this.filteredUserRoleList = fullList.filter(item => ['6', '7'].includes(item.value));
          } else if (user.role_type === '1' || user.role_type === '2') {
            this.filteredUserRoleList = fullList.filter(item => ['5', '6', '7'].includes(item.value));
          }
          break;
        default:
          this.filteredUserRoleList = [];
      }
    } else if (this.mode === 'edit') {
      if (user.role_type === '3') {
        this.filteredUserRoleList = fullList.filter(item => ['4', '5', '6'].includes(item.value));
      } else if (user.role_type === '4') {
        this.filteredUserRoleList = fullList.filter(item => ['5', '6'].includes(item.value));
      } else if (user.role_type === '5') {
        this.filteredUserRoleList = fullList.filter(item => ['6', '7'].includes(item.value));
      } else {
        this.filteredUserRoleList = fullList;
      }
    }
    console.log(this.filteredUserRoleList);
  }

  // 基本資料 Title 套用 RoleType Name
  get selectedRoleName(): string {
    const selectedValue = this.Form.get('role_type')?.value;
    const matched = this.filteredUserRoleList.find(item => item.value === selectedValue);
    return matched?.name || '使用者';
  }
  //#endregion

  //#region 獲取資料功能
  async get_data() {
    const account_id = this.accountData.AccountID;

    // 檢查 account_id 是否為空或 undefined
    if (!account_id) {
      return Promise.resolve({}); // 直接回傳空物件
    }

    const data_import = { account_id };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_list(data_import).subscribe(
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

  async get_organ_list(): Promise<OrganDtl[]> { // 明確指定回傳 Promise<CodeDtl[]>
    const user = this.user_obj;

    // 檢查 user 是否為空或 undefined
    if (!user) {
      return Promise.resolve([]); // 如果 user 不存在，回傳空的 CodeDtl 陣列
    }

    let organType: string[] = [];
    let cityCode: string = '';

    // 醫事司/管理中心
    if (user.role_type === '1' || user.role_type === '2') {
      organType = ['0', '1', '2'];
      // 衛生局主管
    } else if (user.role_type === '3') {
      organType = ['1', '2'];
      cityCode = user.userCitycode ?? '';
      // 衛生局個管員/醫療院所醫師/醫療院所個管員
    } else if (user.role_type === '4') {
      organType = ['2'];
      cityCode = user.userCitycode ?? '';
    } else if (user.role_type === '5') {
      return Promise.resolve([
        {
          name: user.userHospsName,
          value: user.unit_id,
          role: user.ProcessUnit,
          code: user.userHospcode
        }
      ]);
    }

    const data_import = {
      CityCode: cityCode,
      OrganType: organType
    };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_mgmt_Organ_list(data_import).subscribe(
        (response: any[]) => {
          if (Array.isArray(response) && response.length > 0) {
            const codeDtlArray: OrganDtl[] = response.map(item => ({
              name: item.OrganName,
              value: item.OrganSno,
              role: item.OrganRole,
              code: item.OrganCode
            }));
            resolve(codeDtlArray);
          } else {
            resolve([]);
          }
        },
        (error) => {
          reject(error);
        }
      );
    });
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
          if (code_id === 'USER_ROLE_TYPE') {
            this.UserRoleType_list = list;
          } else if (code_id === 'SPECIALTY_TYPE') {
            this.SpecialtyType_list = list;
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

  getUserTypeName(): void {
    this.data = this.data.map((item: { role_type: string; }) => {
      const role_type = this.UserRoleType_list.find(type => type.value === item.role_type);
      const role_typeName = role_type ? role_type.name : '-';

      return {
        ...item,
        role_typeName
      }
    });
  }
  //#endregion

  //#region 按鈕相關功能
  async onAcceptCase() {
    const formValues = this.Form.getRawValue();
    const user = this.user_obj;
    const OrganSno = formValues.unit_id;
    const selectedOrgan = this.organ_list.find(organ => organ.value === OrganSno);
    const OrganCode = selectedOrgan?.code ?? null;
    let note = '';

    // 變更狀態
    if (this.mode === 'edit') {
      const oldStatus = this.ori_data.status;
      const newStatus = this.Form.get('status')?.value;

      if (oldStatus !== newStatus) {
        let title = '';
        let prefix = '';

        if (newStatus === 'Y') {
          title = '請填寫啟用原因';
          prefix = '帳號啟用原因：';
        } else if (newStatus === 'N') {
          title = '請填寫停用原因';
          prefix = '帳號停用原因：';
        } else if (newStatus === 'L') {
          title = '請填寫鎖定原因';
          prefix = '帳號鎖定原因：';
        }

        const result = await this.sweetAlertService.showReasonInput(title);

        if (!result.isConfirmed || !result.value?.trim()) {
          return; // ❌ 結束整個流程，不往下執行
        } else {
          note = `${prefix}${result.value.trim()}`;
        }
      }
    }

    let modeName = '更新';

    if (!this.Form.valid) {
      this.sweetAlertService.showError('請填寫所有必填欄位，再重新提交表單。');
      return;
    }

    // 檢查資料是否重複
    if (this.mode === 'add') {
      modeName = '新增';
      try {
        const data_import = {
          username: formValues.username,
        };

        const response = await firstValueFrom(this.commonApiService.get_account_list_by(data_import));
        if (response && response.length > 0) {
          await this.sweetAlertService.showError(
            `系統已存在帳號【${response[0].username}】，請確認後再重新提交表單。`
          );
          return;
        }
      } catch (error) {
        console.error('取得資料時發生錯誤:', error);
      }
    } else {
      modeName = '更新';
    }

    this.loadingService.OpenLoading();

    try {
      const baseData = {
        CREATED_BY: user.account_id,
        LAST_UPDATED_BY: user.account_id,
        UNIT_ID: OrganSno,
        USERNAME: formValues.username,
        C_NAME: formValues.c_name,
        EMAIL: formValues.email,
        CELLPHONE: formValues.cellphone,
        STATUS: formValues.status,
        ROLE_TYPE: formValues.role_type,
        FailedLoginAttempts: 0,
        SubSpecialty: formValues.SubSpecialty,
        OtherSpecialty: formValues.OtherSpecialty,
        Specialty: formValues.Specialty,
        OrganCode: OrganCode,
        ...(note && { NOTE: note }),
      };

      let data_import: any = {};

      // 呼叫 addAccount 新增帳號
      if (this.mode === 'add') {
        data_import = baseData;

        this.commonApiService.addAccount(data_import).subscribe({
          next: async (response: any) => {
            this.loadingService.CloseLoading();

            // 取得回傳的 user_name 和條件欄位
            const { user_name, HospitalDoctorId, CaseManagerId } = response;

            // 顯示成功訊息
            await this.sweetAlertService.showSuccess(`帳號【${user_name}】資料${modeName}成功`);
            this.router.navigate(['/accountManagement']);
          },
          error: async (err) => {
            this.loadingService.CloseLoading();

            // 如果 HTTP 請求錯誤，顯示錯誤訊息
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
            await this.sweetAlertService.showError(`帳號${modeName}失敗: ${errorMessage}`);
            this.router.navigate(['/accountManagement']);
          }
        });
        // 呼叫 updateAccount 更新帳號
      } else {
        // 僅在更新時加入
        const accountID = this.accountData.AccountID
        data_import = {
          ...baseData,
          ACCOUNT_ID: accountID
        };
        this.commonApiService.updateAccount(data_import).subscribe({
          next: async (response: any) => {
            this.loadingService.CloseLoading();
            await this.sweetAlertService.showSuccess(`帳號【${response.user_name}】資料${modeName}成功`);
            this.router.navigate(['/accountManagement']);
          },
          error: async (err) => {
            this.loadingService.CloseLoading();

            // 如果 HTTP 請求錯誤，顯示錯誤訊息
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
            await this.sweetAlertService.showError(`帳號${modeName}失敗: ${errorMessage}`);
            this.router.navigate(['/accountManagement']);
          }
        });
      }
    } catch (err) {
      this.loadingService.CloseLoading();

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
      this.router.navigate(['/accountManagement']);
    }
  }

  back() {
    this.router.navigateByUrl('/accountManagement');
  }
  //#endregion

  //#region 頁數切換功能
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
  //#endregion

  //#region 狀態相關功能
  toggleStatus() {
    const currentStatus = this.Form.get('status')?.value;

    // 限制[醫療院所]無法變更狀態
    let newStatus = 'Y'; // 預設切換為 Y
    if (currentStatus === 'Y') {
      newStatus = 'N';
    } else if (currentStatus === 'N') {
      newStatus = 'L';
    } else if (currentStatus === 'L') {
      newStatus = 'Y';
    }
    this.Form.patchValue({ status: newStatus });
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'Y': return '啟用';
      case 'N': return '停用';
      case 'L': return '鎖定';
      default: return '未知';
    }
  }

  get StatusControl() {
    return this.Form.get('status');
  }
  //#endregion


}
