import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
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
import { MatDialog } from '@angular/material/dialog';
import { CaseMgmtComponent } from '../../case-mgmt/case-mgmt.component'; // 請依實際路徑調整

interface CodeDtl {
  name: string;
  value: string;
}

interface CaseItem {
  KidsName: string;
  ChildIdno: string;
  BirthDay: string;
  MgmtDate: string;
  MgmtMethod: string;
  CaseMgmtRemark: string;
}

@Component({
  selector: 'app-caseMgmtRecord',
  templateUrl: './caseMgmtRecord.component.html',
  styleUrl: './caseMgmtRecord.component.scss',
})
export class CaseMgmtRecordComponent implements OnInit {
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
      BirthDay: '2025-05-01',
      MgmtDate: '2025-04-25',
      MgmtMethod: '門診/簡訊/多媒體',
      CaseMgmtRemark: ''
    },
    {
      KidsName: '周小華',
      ChildIdno: 'B123456789',
      BirthDay: '2024-01-01',
      MgmtDate: '2025-04-25',
      MgmtMethod: '電話/簡訊',
      CaseMgmtRemark: ''
    },
    {
      KidsName: '林小美',
      ChildIdno: 'C123456789',
      BirthDay: '2025-04-10',
      MgmtDate: '2025-04-25',
      MgmtMethod: '門診/電話/簡訊/多媒體',
      CaseMgmtRemark: ''
    },
    {
      KidsName: '劉小強',
      ChildIdno: 'D123456789',
      BirthDay: '2025-01-01',
      MgmtDate: '2025-04-25',
      MgmtMethod: '簡訊/多媒體',
      CaseMgmtRemark: ''
    },
    {
      KidsName: '何小安',
      ChildIdno: 'E123456789',
      BirthDay: '2024-10-01',
      MgmtDate: '2025-04-25',
      MgmtMethod: '門診/電話/簡訊/多媒體',
      CaseMgmtRemark: ''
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
    private childCaseService: ChildCaseService,
    private dialog: MatDialog,
    private formBuilder: FormBuilder,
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

        // 更新表單資料
        this.form_item_init()

        this.loadingService.CloseLoading();
      } catch (error) {
        console.error('初始化過程中發生錯誤:', error);
      } finally {
        this.loadingService.CloseLoading();
      }
    });
  }

  Form: any = this.formBuilder.group({
    KidsName: '',
    ChildIdno: '',
    BirthDay: '',
  });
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

  async form_item_init() {
    const data = this.data[0];
    const patchData = {
      KidsName: data.KidsName,
      ChildIdno: data.ChildIdno,
      BirthDay: data.BirthDay
    };

    // 先使用 patchValue 來更新整個表單
    this.Form.patchValue(patchData, { emitEvent: false });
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
    this.dialog.open(CaseMgmtComponent, {
      width: '90vw',
      maxHeight: '90vh',
      panelClass: 'custom-dialog',
      data: { /* 傳入資料 */ }
    });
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
