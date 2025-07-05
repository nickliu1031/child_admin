import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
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

      this.get_code_id('BINDING_STATUS');
      this.get_code_id('USER_ROLE_TYPE');
    });
  }
  //#endregion

  //#region 表單功能
  Form: any = this.fb.group({
    username: [{ value: '', disabled: false }], // 帳號
    c_name: [{ value: '', disabled: false }], // 姓名
    organname: [{ value: '', disabled: false }], // 所屬單位
    doctorname: [{ value: '', disabled: false }], // 所屬醫師
    status: [{ value: [], disabled: false }], // 狀態
  });

  FromClear() {
    const user = this.user_obj
    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      username: '',
      c_name: '',
      organname: '',
      doctorname: '',
      status: '',
    });

    // 清空搜尋結果
    this.data = [];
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
          response = await firstValueFrom(this.commonApiService.get_binding_mgmt_Search_Hospital(data_import));
          // 醫療院所醫師
        } else if (user.role_type === '6') {
          data_import.doctoraccount = user.useraccount;
          response = await firstValueFrom(this.commonApiService.get_binding_mgmt_Search_Doctor(data_import));
          // 醫師個管員
        } else if (user.role_type === '7') {
          data_import.username = user.useraccount;
          response = await firstValueFrom(this.commonApiService.get_binding_mgmt_Search_Doctor(data_import));
        }
      }

      this.data = response || [];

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
    return role === '6';
  }
  //#endregion

  //#region 彈跳表單
  async binding_Modify_dialog(item: any, mode: 'edit' | 'add' | 'view') {
    // 開啟輸入表單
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
    const caseMagdata = this.data;

    if (!dialogData) {
      return false;
    }

    //#region 新增綁定
    if (mode === 'add') {
      try {
        this.loadingService.OpenLoading();

        // 檢查個管員資料是否存在
        const CaseData: any = await firstValueFrom(this.commonApiService.getCaseManagerData(dialogData.username));
        if (CaseData) {
          const NameCheck = CaseData.Name !== dialogData.c_name;
          const OrganCodeCheck = CaseData.OrganCode !== dialogData.organcode;

          if (NameCheck) {
            await this.sweetAlertService.showError(`輸入的個管員姓名與帳號不符，請確認後重新輸入`);
            this.loadingService.CloseLoading();
            return
          }

          if (OrganCodeCheck) {
            await this.sweetAlertService.showError(`輸入的個管員單位與帳號不符，請確認後重新輸入`);
            this.loadingService.CloseLoading();
            return
          }

          // 檢查醫師資料是否存在，不存在則建立
          const doctorInfo = {
            USERNAME: user.useraccount,
            OrganCode: user.userHospcode,
            C_NAME: user.username
          };

          const DoctorData = await firstValueFrom(this.commonApiService.addDoctorData(doctorInfo));

          const searchData = {
            DoctorId: DoctorData.HospitalDoctorId,
            CaseManagerId: CaseData.CaseManagerId,
            status: ['1']
          };
          const bindingArray = await firstValueFrom(this.commonApiService.get_binding_mgmt_Search_Doctor(searchData));


          // 檢查是否有相同綁定資料
          if (bindingArray && bindingArray.length > 0) {
            await this.sweetAlertService.showError(`綁定資料已存在`);
            this.loadingService.CloseLoading();
            return;
          }

          const binding_data = {
            HospitalDoctorId: DoctorData.HospitalDoctorId,
            CaseManagerId: CaseData.CaseManagerId
          };

          // 創建綁定資料
          const bindingInfo = await this.CreateBinding(binding_data);

          if (bindingInfo && bindingInfo.success) {

            const data_import = {
              username: dialogData.username,
            };

            // 查詢醫師個管員帳號資料
            const accountData = await firstValueFrom(this.commonApiService.get_account_list_by(data_import));
            const AccountData = accountData[0];

            // 修改帳號狀態
            if (AccountData && AccountData.status === 'N') {
              await this.ChangeAccountStatus(AccountData.account_id, 'Y', '');
            }

            this.sweetAlertService.showSuccess(`個管員${bindingInfo.message}`);
            this.onSearch() //更新查詢結果(刷新頁面)
          } else {
            this.loadingService.CloseLoading();
            return;
          }
        } else {
          // 查詢個管員 OrganCode
          const organ_import = {
            OrganSno: dialogData.unit_id,
          }
          const organdata = await firstValueFrom(this.commonApiService.get_organ_list_by(organ_import));

          if (!organdata || organdata.length === 0) {
            this.loadingService.CloseLoading();
            return false;
          }

          const organcode = organdata[0].OrganCode;

          // 無帳號先創建個管員資料檔
          const data_import = {
            CREATED_BY: user.account_id,
            LAST_UPDATED_BY: user.account_id,
            UNIT_ID: dialogData.unit_id,
            USERNAME: dialogData.username,
            C_NAME: dialogData.c_name,
            EMAIL: dialogData.username,
            OrganCode: organcode,
            CELLPHONE: '',
            STATUS: 'Y',
            ROLE_TYPE: '7',
            FailedLoginAttempts: 0
          };

          // 儲存個管員資料檔
          const caseData = await this.CreateAccount(data_import);

          if (!caseData) {
            this.loadingService.CloseLoading();
            return;
          }

          // 檢查醫師資料是否存在，不存在則建立
          const doctorInfo = {
            USERNAME: user.useraccount,
            OrganCode: user.userHospcode,
            C_NAME: user.username
          };

          const DoctorData = await firstValueFrom(this.commonApiService.addDoctorData(doctorInfo));

          // 創建綁定資料檔
          const binding_data = {
            HospitalDoctorId: DoctorData.HospitalDoctorId,
            CaseManagerId: caseData.CaseManagerId,
            CaseManagerAccount: dialogData.username,
            AccountStatus: 'Y'
          };

          // 儲存綁定資料檔，建立綁定
          const bindingInfo = await this.CreateBinding(binding_data);

          if (bindingInfo && bindingInfo.success) {

            const data_import = {
              username: dialogData.username,
            };

            // 查詢醫師個管員帳號資料
            const accountData = await firstValueFrom(this.commonApiService.get_account_list_by(data_import));
            const AccountData = accountData[0];

            // 修改帳號狀態
            if (AccountData && AccountData.status === 'N') {
              this.ChangeAccountStatus(AccountData.account_id, 'Y', '');
            }

            this.sweetAlertService.showSuccess(`個管員${bindingInfo.message}`);
            this.onSearch() //更新查詢結果(刷新頁面)
          } else {
            this.loadingService.CloseLoading();
            return;
          }
        }
      } catch (error) {
        const errorMessage = this.sweetAlertService.getHttpErrorMessage(error);
        await this.sweetAlertService.showError(`個管員綁定失敗: ${errorMessage}`);
      } finally {
        this.loadingService.CloseLoading();
      }
    //#region 編輯綁定
    } else if (mode === 'edit') {
      const USERNAME = item.username;

      // 檢查個管員資料是否存在
      const CaseData: any = await firstValueFrom(this.commonApiService.getCaseManagerData(USERNAME));
      if (CaseData) {
        const data_import = {
          CaseManagerId: CaseData.CaseManagerId,
          C_NAME: dialogData.c_name,
          OrganCode: dialogData.organcode,
          UNIT_ID: dialogData.unit_id,
          NEW_USERNAME: dialogData.username,
          EMAIL: dialogData.username,
          USERNAME: USERNAME,
          LAST_UPDATED_BY: user.account_id,
          ROLE_TYPE: item.role_type
        };
        const response = await this.UpdateAccount(data_import);
        if (response) {
          this.sweetAlertService.showSuccess(`帳號【${response.user_name}】資料更新成功`);

          //更新查詢結果(刷新頁面)
          this.onSearch()
        }
      }
    }
    return dialogData;
  }
  //#endregion

  //#region 資料儲存
  async CreateAccount(data: any) {
    try {
      const response: any = await firstValueFrom(this.commonApiService.addAccount(data));

      if (response) {
        return response
      } else {
        await this.sweetAlertService.showError(`帳號新增失敗`);
        return null;
      }
    } catch (error) {
      const errorMessage = this.sweetAlertService.getHttpErrorMessage(error);
      await this.sweetAlertService.showError(`帳號新增失敗: ${errorMessage}`);
      return null;
    }
  }

  async UpdateAccount(data: any) {
    try {
      const response: any = await firstValueFrom(this.commonApiService.updateAccount(data));

      if (response) {
        return response
      } else {
        await this.sweetAlertService.showError(`帳號更新失敗`);
        return null;
      }
    } catch (error) {
      const errorMessage = this.sweetAlertService.getHttpErrorMessage(error);
      await this.sweetAlertService.showError(`帳號更新失敗: ${errorMessage}`);
      return null;
    }
  }

  async CreateBinding(data: any) {
    try {
      const response: any = await firstValueFrom(this.commonApiService.creatBinding(data));

      if (response) {
        return response;
      } else {
        await this.sweetAlertService.showError(`綁定失敗: ${response?.message || '請稍後再試'}`);
        return null;
      }

    } catch (error) {
      const errorMessage = this.sweetAlertService.getHttpErrorMessage(error);
      await this.sweetAlertService.showError(`個管員綁定失敗: ${errorMessage}`);
      return null;
    }
  }
  //#endregion

  //#region 狀態相關功能
  // 開啟原因輸入對話框
  async openReasonModal(item: any, newStatus: '0' | '1') {
    // 如果當前狀態已經是目標狀態，直接返回，不繼續執行
    if (item.status === newStatus) {
      return;
    }

    // 送出前顯示確認對話框
    const result = await this.sweetAlertService.showConfirm(
      '解除確認',
      '請問您確定要解除綁定嗎？'
    );

    if (result.isConfirmed) {
      this.ChangeBindingStatus(item, newStatus);
    }

  }

  async ChangeBindingStatus(item: any, newStatus: '0' | '1') {
    const getDate = new Date()

    this.loadingService.OpenLoading();

    try {
      const updateData = {
        BindingId: item.BindingId,
        status: newStatus,
        UnbindingDT: getDate,
        account_id: item.account_id,
        account_status: 'N',
        account_ModifyUser: 1,
        account_note: '系統偵測到該個管員未綁定任何醫師，已自動將其帳號設為停用狀態。'
      };

      await firstValueFrom(this.commonApiService.changeBindingStatus(updateData));

      // 更新前端表格內的狀態，讓 UI 立即變更
      item.status = newStatus;
      item.statusName = newStatus === '1' ? '綁定' : '解除綁定';
      item.UnbindingDT = getDate;

    } catch (error) {
      await this.commonService.handleError(error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  async ChangeAccountStatus(account_id: number, newStatus: 'Y' | 'N', note: string) {
    const user = this.user_obj;

    try {
      const updateData = {
        account_id: account_id,
        status: newStatus,
        ModifyUser: user.account_id,
        note: note  // 將原因一併送到後端
      };

      await firstValueFrom(this.commonApiService.changeStatus(updateData));

    } catch (error) {
      await this.commonService.handleError(error);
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


  //#region 欄位顯示邏輯
  shouldShowField(field: string): boolean {
    const role = this.user_obj.role_type;

    switch (field) {
      case 'username':
        return ['2','5', '6'].includes(role);
      case 'c_name':
        return ['2','5', '6'].includes(role);
      case 'organname':
        return ['2','6'].includes(role);
      case 'doctorname':
        return ['2','5', '7'].includes(role);
      case 'status':
        return ['2','5', '6', '7'].includes(role);
      default:
        return false;
    }

    // switch (field) {
    //   case 'username':
    //     return ['5', '6'].includes(role);
    //   case 'c_name':
    //     return ['5', '6'].includes(role);
    //   case 'organname':
    //     return ['6'].includes(role);
    //   case 'doctorname':
    //     return ['5', '7'].includes(role);
    //   case 'status':
    //     return ['5', '6', '7'].includes(role);
    //   default:
    //     return false;
    // }
  }
  //#endregion
}
