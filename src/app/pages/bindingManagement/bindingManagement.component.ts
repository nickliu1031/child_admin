import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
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
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { BindingModifyComponent } from '../../components/binding_modify/binding_modify.component';
import { MatDialog } from '@angular/material/dialog';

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
  selector: 'app-bindingManagement',
  templateUrl: './bindingManagement.component.html',
  styleUrls: ['./bindingManagement.component.scss'],

})
export class BindingManagementComponent implements OnInit {
  data: any[] = [];
  user_obj: any = {};

  status_list: CodeDtl[] = [];
  roletype_list: CodeDtl[] = [];
  RoleType_list: CodeDtl[] = [];
  organ_list: OrganDtl[] = [];

  start = false;
  isDialogOpen = false; // 控制彈窗顯示
  // selectedorgantype = ''; // 存儲選擇的類別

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
    private matDialog: MatDialog,
  ) { }

  //#region 初始化
  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 初始化登入用戶資料
      this.user_obj = this.authService.get_usr_obj();
      const user = this.user_obj

      this.form_item_init();
      // this.form_change()

      this.get_code_id('BINDING_STATUS');
      this.get_code_id('USER_ROLE_TYPE');
    });
  }
  //#endregion

  //#region 表單功能
  Form: any = this.fb.group({
    username: [{ value: '', disabled: false }], // 帳號
    c_name: [{ value: '', disabled: false }], // 姓名
    status: [{ value: [], disabled: false }], // 狀態
  });

  FromClear() {
    const user = this.user_obj
    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      username: '',
      // unit_id: null,
      c_name: '',
      status: '',
      // role_type: '',
    });

    // 清空搜尋結果
    this.data = [];

    // // Form清除後需要再把值塞回去
    // if (user.role_type === '5') {
    //   this.Form.get('unit_id')?.enable({ emitEvent: false });
    //   this.Form.get('unit_id')?.setValue(user.unit_id);
    //   this.Form.get('unit_id')?.disable({ emitEvent: false });
    // }
  }

  form_item_init() {
    const user = this.user_obj;

    // if (user.role_type === '5') {
    //   this.FromClear();
    //   this.Form.get('unit_id')?.enable({ emitEvent: false });
    //   this.Form.get('unit_id')?.setValue(user.unit_id);
    //   this.Form.get('unit_id')?.disable({ emitEvent: false });
    // }
  }
  //#endregion

  //#region 獲取資料功能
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
        } else if (code_id === 'BINDING_STATUS') {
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

  getBindingStatusName(): void {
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
    let response: any;

    //清除舊資料
    this.data = [];
    this.goToFirstPage();

    const user = this.user_obj;

    this.loadingService.OpenLoading();

    try {
      const data_import = this.Form.getRawValue();

      if (user) {
        // 醫療院所
        if (user.role_type === '5') {
          data_import.unit_id = user.unit_id;
          data_import.role_type = '7';
          response = await this.commonApiService.get_binding_mgmt_Search_Hospital(data_import).toPromise();
          // 醫療院所醫師
        } else if (user.role_type === '6') {
          data_import.account_id = user.account_id;
        }
      }

      this.data = response || [];

      // this.getCityAndAreaName();
      this.getBindingStatusName();
      this.getRoleTypeName();
    } catch (error) {
      await this.commonService.handleError(error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  isRoleAllowAdded(): boolean {
    const role = this.user_obj?.role_type;
    return role !== '5';
  }

  async binding_Modify_dialog(item: any, mode: 'edit' | 'add' | 'view') {
    const dialogRef = this.matDialog.open(BindingModifyComponent, {
      hasBackdrop: true,
      backdropClass: 'popup_form_backdrop',
      panelClass: 'popup_form_dialog',
      data: {
        account_id: item ? item.account_id : '',
        mode: mode
      }
    });

    const dialogData: any = await lastValueFrom(dialogRef.afterClosed());
    const user = this.user_obj;

    if (dialogData) {
      dialogData.username = user.username;
      this.sweetAlertService.showSuccess(dialogData.email);
      return false;
    } else {
      return false;
    }

    // 更新使用者資料
    this.authService.updateBindingData(dialogData).subscribe({
      next: (res) => {
        this.sweetAlertService.showSuccess(res.message || '變更成功');
      },
      error: (err) => {
        // 這裡通常不會進來，除非 catchError 中選擇 throwError
        console.error('更新失敗：', err);
      }
    });

    return dialogData;
  }

  //#endregion

  //#region 狀態相關功能
  // 開啟原因輸入對話框
  openReasonModal(item: any, newStatus: '0' | '1') {
    // 如果當前狀態已經是目標狀態，直接返回，不繼續執行
    if (item.status === newStatus) {
      return;
    }

    this.changeStatus(item, newStatus);
  }

  async changeStatus(item: any, newStatus: '0' | '1') {
    const user = this.user_obj;

    this.loadingService.OpenLoading();

    try {
      const updateData = {
        BindingId: item.BindingId,
        status: newStatus
      };

      await firstValueFrom(this.commonApiService.changeBindingStatus(updateData));

      // 更新前端表格內的狀態，讓 UI 立即變更
      item.status = newStatus;
      item.statusName = newStatus === '1' ? '綁定' : '解除綁定';

    } catch (error) {
      await this.commonService.handleError(error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case '1':
        return 'text-green'; // 綠色
      case '0':
        return 'text-red'; // 紅色
      default:
        return ''; // 預設無顏色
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
