import { Component, OnInit } from '@angular/core';
import { CommonApiService } from '../../providers/services/common-api.service';
import { AuthService } from '../auth/auth.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { OrganService } from '../../providers/services/organ.service';
import { AccountService } from '../../providers/services/account.service';

interface CodeDtl {
  name: string;
  value: string;
}

@Component({
  selector: 'app-organAccountList',
  templateUrl: './organAccountList.component.html',
  styleUrl: './organAccountList.component.scss',
})
export class OrganAccountListComponent implements OnInit {  
  start = false;
  OrganSno: string | null = null;
  
  user_obj: any = {};
  data_import: any = {}
  data: any[] = [];
  Organ_list: any[] = [];
  
  UserRoleType_list: CodeDtl[] = [];
  AccountStatus_list: CodeDtl[] = [];
  

  constructor(
    private router: Router,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private appInitializationService: AppInitializationService,
    private organService: OrganService,
    private accountService: AccountService
  ) {
  }

  //#region 初始化
  async ngOnInit(): Promise<void> {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      // 初始化登入用戶資料
      this.user_obj = this.authService.get_usr_obj();

      this.data = await this.get_data() as any;

      // 取得資料
      await this.get_code_id('USER_ROLE_TYPE');
      await this.get_code_id('ACCOUNT_STATUS');

      // 比對資料取中文名稱
      this.getUserTypeName();
      this.getAccountTypeName();
    });
  }
  //#endregion

  //#region 表單功能
  // Form: any = this.fb.group({
  //   username: [{ value: '', disabled: false }], // 帳號
  //   role_type: [{ value: '', disabled: false }], // 使用者角色
  //   c_name: [{ value: '', disabled: false }], // 姓名
  //   unit_id: [{ value: '', disabled: false }], // 所屬單位
  //   OrganName: [{ value: '', disabled: false }], // 所屬單位名稱
  //   doctors: [{ value: '', disabled: false }], // 所屬醫師
  //   status: [{ value: '', disabled: false }], // 狀態
  //   logintime: [{ value: '', disabled: false }], // 最後登入時間
  // });

  // async form_item_init() {
  //   if (!this.data) {
  //     return;
  //   }

  //   // 先使用 patchValue 來更新整個表單
  //   this.Form.patchValue(this.data, { emitEvent: false });
  // }

  form_change() {

  }
  //#endregion

  //#region 獲取資料功能
  async get_data() {
    const OrganSno = this.organService.getOrganSno();

    // 檢查 OrganName 是否為空或 undefined
    if (!OrganSno) {
      return Promise.resolve({}); // 直接回傳空物件
    }

    this.data_import = { OrganSno };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_list(this.data_import).subscribe(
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
          } else if (code_id === 'ACCOUNT_STATUS') {
            this.AccountStatus_list = list;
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
    this.data = this.data.map((item) => {
      const status = this.AccountStatus_list.find(status => status.value === item.status);
      const statusName = status ? status.name : '-';

      return {
        ...item,
        statusName
      }
    });
  }

  getAccountTypeName(): void {
    this.data = this.data.map((item) => {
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
  addAccount() {
    // this.router.navigate(['/organContent/doctorCheck']);
    this.router.navigate(['/organContent/accountAdded'], { queryParams: { mode: 'add' } });
  }

  back() {
    this.router.navigateByUrl('/hospManagement');
  }

  onEdit(item: any) {
    const AccountID = item.account_id === null ? "" : item.account_id;

    // 存入 sessionStorage，確保不會存入 "null"（字串）
    this.accountService.setAccountID(AccountID);

    // 直接導航，不傳 `state`
    this.router.navigate(['/organContent/accountAdded'], { queryParams: { mode: 'edit' } });
  }

  disableAccount() {
    console.log('停用')
  }

  enableAccount() {
    console.log('啟用')
  }
  //#endregion

  //#region 狀態相關功能
  getStatusClass(status: string): string {
    switch (status) {
      case '啟用':
        return 'text-green'; // 綠色
      case '停用':
        return 'text-red'; // 紅色
      case '鎖定':
        return 'text-orange'; // 橘色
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

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }
  //#endregion



}