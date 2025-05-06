import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
import { CityArea } from '../../../models/city-area.model';
import { HospitalOrgan } from '../../../models/hospital-organ.model'
import { LoadingService } from '../../providers/services/loading.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../auth/auth.service';
import { OrganService } from '../../providers/services/organ.service';
import { AccountService } from '../../providers/services/account.service';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

interface CodeDtl {
  name: string;
  value: string;
}

interface OrganDtl {
  name: string;
  value: string;
  role: string;
}

@Component({
  selector: 'app-accountManagement',
  templateUrl: './accountManagement.component.html',
  styleUrls: ['./accountManagement.component.scss'],

})
export class AccountManagementComponent implements OnInit {
  data: any[] = [];
  user_obj: any = {};

  status_list: CodeDtl[] = [];
  roletype_list: CodeDtl[] = [];
  RoleType_list: CodeDtl[] = [];
  organ_list: OrganDtl[] = [];

  start = false;
  isDialogOpen = false; // 控制彈窗顯示
  selectedorgantype = ''; // 存儲選擇的類別

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private commonApiService: CommonApiService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private authService: AuthService,
    private organService: OrganService,
    private sweetAlertService: SweetAlertService,
    private accountService: AccountService,
    private commonService: CommonService,
  ) { }

  //#region 初始化
  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 初始化登入用戶資料
      this.user_obj = this.authService.get_usr_obj();
      const user = this.user_obj

      // 獲取所屬單位清單
      if (user) {
        if (user.role_type === '5') {
          this.organ_list = [
            {
              name: user.userHospsName,
              value: user.unit_id,
              role: user.organtype
            }
          ];
        }
        this.organ_list = await this.get_data();
      }

      this.form_item_init();
      // this.form_change()

      this.get_code_id('ACCOUNT_STATUS');
      this.get_code_id('USER_ROLE_TYPE');
    });
  }
  //#endregion

  //#region 表單功能
  Form: any = this.fb.group({
    username: [{ value: '', disabled: false }], // 帳號
    unit_id: [{ value: null, disabled: false }], // 所屬單位
    c_name: [{ value: '', disabled: false }], // 姓名
    status: [{ value: [], disabled: false }], // 狀態
    role_type: [{ value: '', disabled: false }], // 使用者角色
  });

  FromClear() {
    const user = this.user_obj
    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      username: '',
      unit_id: null,
      c_name: '',
      status: '',
      role_type: '',
    });

    // 清空搜尋結果
    this.data = [];

    // Form清除後需要再把值塞回去
    if (user.role_type === '5') {
      this.Form.get('unit_id')?.enable({ emitEvent: false });
      this.Form.get('unit_id')?.setValue(user.unit_id);
      this.Form.get('unit_id')?.disable({ emitEvent: false });
    }
  }

  form_item_init() {
    const user = this.user_obj;

    if (user.role_type === '5') {
      this.FromClear();
      this.Form.get('unit_id')?.enable({ emitEvent: false });
      this.Form.get('unit_id')?.setValue(user.unit_id);
      this.Form.get('unit_id')?.disable({ emitEvent: false });
    }
  }
  //#endregion

  //#region 獲取資料功能
  async get_data(): Promise<OrganDtl[]> { // 明確指定回傳 Promise<CodeDtl[]>
    const user = this.user_obj;

    // 檢查 user 是否為空或 undefined
    if (!user) {
      return Promise.resolve([]); // 如果 user 不存在，回傳空的 CodeDtl 陣列
    }

    let OrganType: string[] = [];

    if (user.role_type === '1' || user.role_type === '2') {
      OrganType = ['0', '1', '2'];
    } else if (user.role_type === '3' || user.role_type === '4') {
      OrganType = ['1', '2'];
    } else if (user.role_type === '5' || user.role_type === '6') {
      OrganType = ['2'];
    }

    const data_import = {
      CityCode: user.userCitycode ?? '',
      OrganType: OrganType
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
    const user = this.user_obj;

    const data_import = {
      CODE_ID: code_id,
    };

    this.commonApiService.get_code_id(data_import).subscribe(
      (response: any) => {
        const list = response.map((option: any) => {
          return {
            'name': option.codeDtlDesc,
            'value': option.codeNo,
          }
        });

        if (code_id === 'USER_ROLE_TYPE') {
          this.roletype_list = list;
        } else if (code_id === 'ACCOUNT_STATUS') {
          this.status_list = list;
        }

        // 依據 Role_Type 給予適當的查詢權限
        // 衛生局
        if (user.role_type === '3') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '4' || item.value === '5' || item.value === '6';
          });
          // 醫療院所
        } else if (user.role_type === '4') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '5' || item.value === '6';
          });
          // 醫療院所醫師
        } else if (user.role_type === '5') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '6' || item.value === '7';
          });
          // 醫療院所個管員
        } else if (user.role_type === '6') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '7';
          });
        } else {
          this.RoleType_list = this.roletype_list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  getAccountStatusName(): void {
    this.data = this.data.map((item) => {
      const status = this.status_list.find(status => status.value === item.status);
      const statusName = status ? status.name : '-';

      return {
        ...item,
        statusName
      }
    });
  }

  getRoleTypeName(): void {
    this.data = this.data.map((item) => {
      const type = this.roletype_list.find(type => type.value === item.role_type);
      const RoleTypeName = type ? type.name : '-';

      return {
        ...item,
        RoleTypeName
      }
    });
  }
  //#endregion

  //#region 按鈕相關功能
  async onSearch(): Promise<void> {
    //清除舊資料
    this.data = [];
    this.goToFirstPage();

    const user = this.user_obj;

    this.loadingService.OpenLoading();

    try {
      const data_import = this.Form.getRawValue();

      // 將調整過的 organ_list 帶入data_import.unit_id
      if (!data_import.unit_id) {
        if (user.role_type === '1' || user.role_type === '2') {
          data_import.unit_id = '';
        } else {
          data_import.unit_id = this.organ_list.map(item => item.value);
        }
      }

      // 將調整過的 RoleType_list 帶入data_import.unit_id
      if (!data_import.role_type) {
        if (user.role_type === '1' || user.role_type === '2') {
          data_import.role_type = '';
        } else {
          data_import.role_type = this.RoleType_list.map(item => item.value);
        }
      }

      const response = await this.commonApiService.get_account_mgmt_Search(data_import).toPromise();
      this.data = response || [];

      // this.getCityAndAreaName();
      this.getAccountStatusName();
      this.getRoleTypeName();
    } catch (error) {
      await this.commonService.handleError(error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  onAdded() {
    // 清除 sessionStorage
    this.organService.clearOrganInfo();
    this.accountService.clearAccountInfo();

    this.router.navigate(['/accountContent/accountAdded'], { queryParams: { mode: 'add' } });
  }

  onEdit(item: any) {
    const AccountID = item.account_id === null ? "" : item.account_id;

    // 保存Accoount資料
    this.accountService.setAccountInfo({
      AccountID: AccountID
    });

    // 保存Accoount資料
    this.organService.setOrganInfo({
      OrganName: item.organname,
      OrganCode: item.organcode,
      OrganSno: item.unit_id,
      OrganRole: item.organtype
    });

    // 直接導航，不傳 `state`
    this.router.navigate(['/accountContent/accountAdded'], { queryParams: { mode: 'edit' } });
  }

  isRoleAllowAdded(): boolean {
    const role = this.user_obj?.role_type;
    return role !== '1' && role !== '2';
  }
  //#endregion

  //#region 狀態相關功能
  // 開啟原因輸入對話框
  openReasonModal(item: any, newStatus: 'Y' | 'N') {
    // 如果當前狀態已經是目標狀態，直接返回，不繼續執行
    if (item.status === newStatus) {
      return;
    }

    // 根據狀態決定標題
    const title = newStatus === 'Y' ? '請填寫啟用原因' : '請填寫停用原因';
    const prefix = newStatus === 'Y' ? '帳號啟用原因：' : '帳號停用原因：';

    // 使用剛剛添加的 showReasonInput 方法
    this.sweetAlertService.showReasonInput(title).then((result) => {
      // 如果用戶點擊確認，且輸入了原因
      if (result.isConfirmed) {
        const note = `${prefix} ${result.value}`; // 在原因前加上對應的文字
        // 調用狀態變更函數，並傳入原因
        this.changeStatus(item, newStatus, note);
      }
    });
  }

  async changeStatus(item: any, newStatus: 'Y' | 'N', note: string) {
    const user = this.user_obj;

    this.loadingService.OpenLoading();

    try {
      const updateData = {
        account_id: item.account_id,
        status: newStatus,
        ModifyUser: user.account_id,
        note: note  // 將原因一併送到後端
      };

      await firstValueFrom(this.commonApiService.changeStatus(updateData));

      // 更新前端表格內的狀態，讓 UI 立即變更
      item.status = newStatus;
      item.statusName = newStatus === 'Y' ? '啟用' : '停用';

      // 顯示成功訊息
      // await this.sweetAlertService.showSuccess('狀態更新成功');

    } catch (error) {
      await this.commonService.handleError(error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case '啟用':
        return 'text-green'; // 綠色
      case '停用':
        return 'text-red'; // 紅色
      case '鎖定':
        return 'color: #f39c12'; // 橘色
      default:
        return ''; // 預設無顏色
    }
  }

  // 檢查Account清單是否存在[已啟用]的帳號
  async checkOrganStatus(OrganSno: number): Promise<boolean> {
    const data_import = { OrganSno };

    try {
      const accountList = await firstValueFrom(
        this.commonApiService.get_account_list(data_import)
      );

      if (!Array.isArray(accountList)) {
        console.warn('API 回傳的資料格式錯誤，預期應為陣列:', accountList);
        return false;
      }

      return accountList.some(account => account.status === 'Y');
    } catch (error) {
      await this.commonService.handleError(error);
      return false;
    }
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

  goToFirstPage() {
    this.currentPage = 1;  // 設定回到第1頁
  }

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }
  //#endregion

}
