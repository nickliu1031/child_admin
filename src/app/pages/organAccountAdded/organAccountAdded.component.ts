import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { AuthService } from '../auth/auth.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { ActivatedRoute, Router } from '@angular/router';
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

@Component({
  selector: 'app-organAccountAdded',
  templateUrl: './organAccountAdded.component.html',
  styleUrl: './organAccountAdded.component.scss',
})
export class OrganAccountAddedComponent implements OnInit {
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

        // 先取得所有基礎資料
        await Promise.all([
          this.get_code_id('USER_ROLE_TYPE'),
          this.get_code_id('SPECIALTY_TYPE')
        ]);

        // 取得表單資料
        if (this.accountData) {
          this.ori_data = await this.get_data();
        }

        // 初始化表單
        await this.form_item_init();
        // if (this.organData) {
        //   await this.form_item_init();
        // }

        // 設定表單監聽
        this.form_change();
        this.filterUserRolesByPermission();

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
    role_type: [{ value: null, disabled: false }, Validators.required], // 使用者角色
    organname: [{ value: '', disabled: true }, Validators.required], // 所屬單位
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
    // 如果是新增帳號，就清除比表單資料
    if (this.mode === 'add') {
      if (this.organData) {
        const OrganName = this.organData.OrganName;

        this.FromClear();
        this.Form.get('organname')?.enable({ emitEvent: false });
        this.Form.get('organname')?.setValue(OrganName);
        this.Form.get('organname')?.disable({ emitEvent: false });
      } else {
        const user = this.user_obj;
        if (user.role_type === '1' || user.role_type === '2') {
          this.Form.get('organname')?.enable({ emitEvent: false });
        }
      }
    } else if (this.mode === 'edit') {
      const patchData = {
        ...this.ori_data,
        Specialty: this.ori_data.Specialty?.toUpperCase() || null
      };

      // 先使用 patchValue 來更新整個表單
      this.Form.patchValue(patchData, { emitEvent: false });

      // 欄位禁用
      // this.Form.get('username')?.disable({ emitEvent: false });
      this.Form.get('role_type')?.disable({ emitEvent: false });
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
  private filterUserRolesByPermission(): void {
    const role = this.user_obj?.role_type;
    const fullList = this.UserRoleType_list;

    switch (role) {
      case '1':
      case '2':
        this.filteredUserRoleList = fullList;
        break;
      case '3':
        this.filteredUserRoleList = fullList.filter(item =>
          this.mode === 'edit'
            ? ['3', '4', '5', '6'].includes(item.value)
            : ['4', '5', '6'].includes(item.value)
        );
        break;
      case '4':
        this.filteredUserRoleList = fullList.filter(item =>
          this.mode === 'edit'
            ? ['4', '5', '6'].includes(item.value)
            : ['5', '6'].includes(item.value)
        );
        break;
      case '5':
        this.filteredUserRoleList = fullList.filter(item =>
          this.mode === 'edit'
            ? ['5', '6', '7'].includes(item.value)
            : ['6', '7'].includes(item.value)
        );
        break;
      case '6':
        this.filteredUserRoleList = fullList.filter(item =>
          this.mode === 'edit'
            ? ['6', '7'].includes(item.value)
            : ['7'].includes(item.value)
        );
        break;
      default:
        this.filteredUserRoleList = [];
    }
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

    // 檢查 OrganName 是否為空或 undefined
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

    let OrganSno: any = '';
    let OrganCode: any = '';

    if (this.organData) {
      OrganCode = this.organData.OrganCode;
      OrganSno = this.organData.OrganSno;
    } else {
      const OrganName = this.Form.get('organname')?.value;
      const organdataArr: any[] = await firstValueFrom(this.commonApiService.get_organcode_by_organname({ OrganName }));
      this.organData = organdataArr[0];
      OrganSno = this.organData.OrganSno;
      OrganCode = this.organData.OrganCode;

      this.organService.setOrganInfo({
        OrganName: this.organData.OrganName,
        OrganCode: this.organData.OrganCode,
        OrganSno: this.organData.OrganSno,
        OrganRole: this.organData.OrganRole
      });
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
        // ACCOUNT_ID: accountID,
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
        OrganCode: OrganCode
      };

      let data_import: any = {};

      // 呼叫 addAccount 新增帳號
      if (this.mode === 'add') {
        data_import = baseData;

        this.commonApiService.addAccount(data_import).subscribe({
          next: (response: any) => {
            // 你可以根據需求顯示成功訊息或進行後續操作
            this.sweetAlertService.showSuccess(`帳號【${response.user_name}】資料${modeName}成功`);
          },
          error: (err) => {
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
            this.sweetAlertService.showError(`帳號${modeName}失敗: ${errorMessage}`);
          }
        });
        // 呼叫 updateAccount 更新帳號
      } else {
        // 僅在更新時才加入ACCOUNT_ID
        data_import = {
          ...baseData,
          ACCOUNT_ID: this.accountData.AccountID
        };

        this.commonApiService.updateAccount(data_import).subscribe({
          next: (response: any) => {
            // 你可以根據需求顯示成功訊息或進行後續操作
            this.sweetAlertService.showSuccess(`帳號【${response.user_name}】資料${modeName}成功`);
          },
          error: (err) => {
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
            this.sweetAlertService.showError(`帳號${modeName}失敗: ${errorMessage}`);
          }
        });
      }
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
      this.router.navigateByUrl('/organContent/organAccountList');
    }
  }

  back() {
    this.router.navigateByUrl('/organContent/organAccountList');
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
