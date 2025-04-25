import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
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

@Component({
  selector: 'app-accountManagement',
  templateUrl: './accountManagement.component.html',
  styleUrls: ['./accountManagement.component.scss'],

})
export class AccountManagementComponent implements OnInit {
  // cityAreaA: CityArea[] = [];
  // cityAreaB: CityArea[] = [];

  data: any[] = [];
  user_obj: any = {};

  status_list: CodeDtl[] = [];
  roletype_list: CodeDtl[] = [];
  RoleType_list: CodeDtl[] = [];
  organ_list: CodeDtl[] = [];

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
              name: user.TransferHospsName,
              value: user.unit_id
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
    unit_id: [{ value: '', disabled: false }], // 所屬單位
    c_name: [{ value: '', disabled: false }], // 姓名
    status: [{ value: '', disabled: false }], // 狀態
    role_type: [{ value: '', disabled: false }], // 使用者角色
  });

  FromClear() {
    const user = this.user_obj
    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      username: '',
      unit_id: '',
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

  // form_change() {
  //   this.Form.get('city_area_a').valueChanges.subscribe((option: any) => {
  //     this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
  //     this.Form.controls['city_area_b'].setValue('')
  //   });
  // }
  //#endregion

  //#region 獲取資料功能
  async get_data(): Promise<CodeDtl[]> { // 明確指定回傳 Promise<CodeDtl[]>
    const user = this.user_obj;

    // 檢查 OrganName 是否為空或 undefined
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
      unit_id: user.unit_id,
      OrganType: OrganType
    };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_mgmt_Organ_list(data_import).subscribe(
        (response: any[]) => {
          if (Array.isArray(response) && response.length > 0) {
            const codeDtlArray: CodeDtl[] = response.map(item => ({
              name: item.organname,
              value: item.unit_id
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

    // return new Promise((resolve, reject) => {
    //   this.commonApiService.get_account_mgmt_Organ_list(data_import).subscribe(
    //     (response: any[]) => {
    //       if (Array.isArray(response) && response.length > 0) {
    //         const codeDtlArray: CodeDtl[] = response.map(item => ({
    //           name: item.name,
    //           value: item.value
    //         }));
    //         resolve(codeDtlArray);
    //       } else {
    //         resolve([]);
    //       }
    //     },
    //     (error) => {
    //       reject(error);
    //     }
    //   );
    // });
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
        if (user.role_type === '3') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '3' || item.value === '4' || item.value === '5' || item.value === '6';
          });
        } else if (user.role_type === '4') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '4' || item.value === '5' || item.value === '6';
          });
        } else if (user.role_type === '5') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '5' || item.value === '6' || item.value === '7';
          });
        } else if (user.role_type === '6') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '6' || item.value === '7';
          });
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  // getCityAndAreaName(): void {
  //   this.data = this.data.map((item) => {
  //     // 找到對應的縣市名稱
  //     const city = this.cityAreaA.find(city => city.areaCode === item.OrganCityCode);
  //     const OrganCityName = city ? city.areaName : "-";

  //     // 找到對應的區域名稱
  //     const area = this.cityAreaB.find(area => area.areaCode === item.OrganAreaCode);
  //     const OrganAreaName = area ? area.areaName : "-";

  //     // 回傳新的物件，包含原始資料與新增的 cityName、areaName
  //     return {
  //       ...item,
  //       OrganCityName,
  //       OrganAreaName
  //     };
  //   });
  // }

  getAccountStatusName(): void {
    this.data = this.data.map((item) => {
      const status = this.status_list.find(status => status.value === item.status);
      const StatusName = status ? status.name : '-';

      return {
        ...item,
        StatusName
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

      // 如果 role_type 沒有被選擇的話，就將所有使用者角色帶入
      if (!data_import.role_type) {
        data_import.role_type = this.RoleType_list.map(item => item.value);
      }

      const response = await this.commonApiService.get_account_mgmt_Search(data_import).toPromise();
      this.data = response || [];

      // this.getCityAndAreaName();
      this.getAccountStatusName();
      this.getRoleTypeName();
    } catch (error) {
      console.error('查詢失敗:', error);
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

    // 直接導航，不傳 `state`
    this.router.navigate(['/accountContent/accountAdded'], { queryParams: { mode: 'edit' } });
  }

  isRoleAllowAdded(): boolean {
    const role = this.user_obj?.role_type;
    return role !== '1' && role !== '2';
  }
  //#endregion

  //#region 狀態相關功能
  async changeStatusToEnable(item: any) {
    // 如果狀態已經是 'Y'，直接返回，不繼續執行
    if (item.OrganStatus === 'Y') {
      return;
    }

    const OrganStatus = 'Y';
    this.loadingService.OpenLoading();

    try {
      const updateData = {
        OrganCode: item.OrganCode,
        organname: item.organname,
        OrganStatus: OrganStatus
      };

      await firstValueFrom(this.organService.changeStatus(updateData));

      //發送成功訊息
      // await this.sweetAlertService.showSuccess('變更成功');

      // **更新前端表格內的狀態，讓 UI 立即變更**
      item.OrganStatus = 'Y';
      item.OrganStatusName = '啟用';

    } catch (err) {
      console.error('更新失敗:', err);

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

      await this.sweetAlertService.showError(`資料更新失敗: ${errorMessage}`);
    } finally {
      this.loadingService.CloseLoading();
    }

  }

  async changeStatusToDisable(item: any) {
    // 如果狀態已經是 'N'，直接返回，不繼續執行
    if (item.OrganStatus === 'N') {
      return;
    }

    const OrganStatus = 'N';

    // 檢查是否已先停用單位底下所有帳號
    const result = await this.checkOrganStatus(item.OrganSno)
    if (result) {
      await this.sweetAlertService.showWarning(
        `發現醫療院所【${item.OrganCode}】尚有啟用中的帳號，<br>無法停用此醫療院所。`
      );
      return;
    }

    this.loadingService.OpenLoading();

    try {
      const updateData = {
        OrganCode: item.OrganCode,
        organname: item.organname,
        OrganStatus: OrganStatus
      };

      await firstValueFrom(this.organService.changeStatus(updateData));

      //發送成功訊息
      // await this.sweetAlertService.showSuccess('變更成功');

      // **更新前端表格內的狀態，讓 UI 立即變更**
      item.OrganStatus = 'N';
      item.OrganStatusName = '停用';

    } catch (err) {
      console.error('更新失敗:', err);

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

      await this.sweetAlertService.showError(`資料更新失敗: ${errorMessage}`);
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
      console.error('查詢帳號狀態失敗:', error);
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
