import { Component, OnInit } from '@angular/core';
import { CommonService } from '../../../providers/services/common.service';
import { CommonApiService } from '../../../providers/services/common-api.service';
import { AuthService } from '../../auth/auth.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../../providers/services/app-initialization';
import { OrganService } from '../../../providers/services/organ.service';
import { AccountService } from '../../../providers/services/account.service';
import { LoadingService } from '../../../providers/services/loading.service';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { SweetAlertService } from '../../../providers/services/sweetalert.service';
import { ChildCaseService } from './../../../providers/services/child-case.service';

interface CodeDtl {
  name: string;
  value: string;
}

interface CaseItem {
  KidsName: string;
  ChildIdno: string;
  BirthDay: string;
}

@Component({
  selector: 'app-preventiveCare',
  templateUrl: './preventiveCare.component.html',
  styleUrl: './preventiveCare.component.scss',
})
export class PreventiveCareComponent implements OnInit {
  start = false;
  OrganSno: string | null = null;

  user_obj: any = {};
  data_import: any = {}
  data: any[] = [];
  Organ_list: any[] = [];

  UserRoleType_list: CodeDtl[] = [];
  AccountStatus_list: CodeDtl[] = [];

  organData: any
  ChildCaseData: any;

  caseList: CaseItem[] = [
    {
      KidsName: '胡小明',
      ChildIdno: 'A123456789',
      BirthDay: '2025-05-01'
    },
    {
      KidsName: '周小華',
      ChildIdno: 'B123456789',
      BirthDay: '2024-01-01'
    },
    {
      KidsName: '林小美',
      ChildIdno: 'C123456789',
      BirthDay: '2025-04-10'
    },
    {
      KidsName: '劉小強',
      ChildIdno: 'D123456789',
      BirthDay: '2025-01-01'
    },
    {
      KidsName: '何小安',
      ChildIdno: 'E123456789',
      BirthDay: '2024-10-01'
    }
  ];


  constructor(
    private router: Router,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private appInitializationService: AppInitializationService,
    private organService: OrganService,
    private accountService: AccountService,
    private loadingService: LoadingService,
    private sweetAlertService: SweetAlertService,
    private commonService: CommonService,
    private childCaseService: ChildCaseService
  ) {
  }

  //#region 初始化
  async ngOnInit(): Promise<void> {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        this.loadingService.OpenLoading();

        // 從 localStorage 取得資料
        this.ChildCaseData = this.childCaseService.getChildCaseInfo();

        // 初始化登入用戶資料
        this.user_obj = this.authService.get_usr_obj();

        this.data = await this.get_data() as any;

        // 取得資料
        await this.get_code_id('USER_ROLE_TYPE');
        await this.get_code_id('ACCOUNT_STATUS');

        // 比對資料取中文名稱
        this.getUserTypeName();
        this.getAccountTypeName();

        this.loadingService.CloseLoading();
      } catch (error) {
        console.error('初始化過程中發生錯誤:', error);
      } finally {
        this.loadingService.CloseLoading();
      }
    });
  }
  //#endregion

  //#region 獲取資料功能
  async get_data() {
    const KidsName = this.ChildCaseData.KidsName;
    const ChildIdno = this.ChildCaseData.ChildIdno;

    // 檢查 KidsName 是否為空或 undefined
    if (!KidsName) {
      return Promise.resolve([]); // 直接回傳空陣列
    }

    const data_import: any = { KidsName, ChildIdno };

    // 到測試陣列查找資料
    const foundCase = this.caseList.find(
      item => item.KidsName === data_import.KidsName && item.ChildIdno === data_import.ChildIdno
    );
    if (foundCase) {
      const birthDate = new Date(foundCase.BirthDay);
      const now = new Date();

      let years = now.getFullYear() - birthDate.getFullYear();
      let months = now.getMonth() - birthDate.getMonth();
      let days = now.getDate() - birthDate.getDate();

      if (days < 0) {
        months--;
        // 計算上個月的天數
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
      }
      if (months < 0) {
        years--;
        months += 12;
      }

      return [{
        ...foundCase,
        age: {
          years,
          months,
          days
        }
      }];
    }
    return [];
  }

  // 依據 Role_Type 給予適當的查詢權限 (3.衛生局主管 4.衛生局個管員 5.醫療院所 6.醫療院所醫師 7.醫療院所個管員)
  // let roletypes: string[] = [];
  // if (user.role_type === '3') {
  //   roletypes = ['4', '5', '6', '7'];
  // } else if (user.role_type === '4') {
  //   roletypes = ['5', '6', '7'];
  // } else if (user.role_type === '5') {
  //   roletypes = ['6', '7'];
  // }

  // this.data_import = {
  //   unit_id: unit_id,
  //   role_type: roletypes
  // };

  // return new Promise((resolve, reject) => {
  //   this.commonApiService.get_account_list(this.data_import).subscribe(
  //     (response: any) => {
  //       resolve(response); // 將查詢結果返回給調用者
  //     },
  //     (error) => {
  //       console.error('查詢失敗:', error);
  //       reject(error); // 返回錯誤給調用者
  //     }
  //   );
  // });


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
    // this.router.navigate(['/organContent/organDoctorCheck']);
    this.router.navigate(['/organContent/organAccountAdded'], { queryParams: { mode: 'add' } });
  }

  back() {

    // 清空暫存資料
    this.data = [];

    // 清除Storge資料
    this.childCaseService.clearChildCaseInfo();

    // 導航回 /organManagement
    this.router.navigateByUrl('/childCaseManagement');
  }

  onEdit(item: any) {
    const AccountID = item.account_id === null ? "" : item.account_id;

    // 保存Accoount資料
    this.accountService.setAccountInfo({
      AccountID: AccountID
    });

    // 直接導航，不傳 `state`
    this.router.navigate(['/organContent/organAccountAdded'], { queryParams: { mode: 'edit' } });
  }

  isRoleAllowAdded(): boolean {
    const role = this.user_obj?.role_type;
    return role !== '1' && role !== '2';
  }

  onHealthRecords(times: string) {
    console.log(times)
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
