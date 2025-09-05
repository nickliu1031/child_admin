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
import dayjs from 'dayjs';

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

  caseList: any[] = [];
  mgmt_list: any[] = [];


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

        // 取得表單資料
        this.refresh_data();

        // 更新表單資料
        this.getChildInfo();

        this.loadingService.CloseLoading();
      } catch (error) {
        console.error('初始化過程中發生錯誤:', error);
      } finally {
        this.loadingService.CloseLoading();
      }
    });
  }
  //#endregion

  //#region Form
  childInfoForm: any = this.formBuilder.group({
    KidsName: '',
    ChildIdno: '',
    BirthDay: '',
  });
  //#endregion

  //#region 獲取資料功能
  async get_data() {
    // 原本的 case 資料
    this.ChildCaseData = this.childCaseService.getChildCaseInfo();

    if (!this.ChildCaseData?.CaseID) {
      return;
    }

    try {
      const mgmt_list = await firstValueFrom(
        this.childCaseService.getMgmtList({ CaseID: this.ChildCaseData.CaseID })
      );
      this.mgmt_list = mgmt_list ?? []; // 存到元件變數（可根據你目前使用邏輯調整）
      return this.mgmt_list
    } catch (error) {
      console.error('取得個案管理紀錄失敗:', error);
      this.mgmt_list = [];
      return this.mgmt_list
    }
  }

  getChildInfo(): void {
    if (!this.ChildCaseData) return;

    const { KidsName, ChildIdno, BirthDay: rawBirthDay } = this.ChildCaseData;

    if (!rawBirthDay) return;

    const date = new Date(rawBirthDay);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const BirthDay = `${yyyy}-${mm}-${dd}`;

    this.childInfoForm.patchValue(
      { KidsName, ChildIdno, BirthDay },
      { emitEvent: false }
    );
  }

  async refresh_data() {
    // this.caseList = await this.get_data() as any[];
    this.data = await this.get_data() as any[];
    // this.data = this.caseList.flatMap(item => item.visitForm ?? []);
  }

  getFormTitle(item: any): string {
    // 建立對應表
    const methodMap: Record<string, string> = {
      '1': '門診',
      '2': '電話',
      '3': '簡訊',
      '4': '多媒體',
      '0': '其他'
    };

    // 轉換ManagementMethod
    const methods = item.ManagementMethod
      .split(',')
      .map((key: string) => methodMap[key] || key)
      .join('/');

    // 組合結果
    if (item.ManagementMethod.includes('0') && item.OtherDescription) {
      // 有「其他」時要加描述
      return `${methods}：${item.OtherDescription}`;
    } else {
      return methods;
    }
  }
  //#endregion

  //#region 按鈕相關功能
  onEdit(item: any) {
    this.dialog.open(CaseMgmtComponent, {
      width: '90vw',
      maxHeight: '90vh',
      panelClass: 'custom-dialog',
      data: {
        mode: 'edit',
        FormItem: item
      }
    }).afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.refresh_data();
      }
    });
  }

  async onAdd(): Promise<void> {
    // 取得目前所有已存在的「管理日期」
    const existingDates = (this.data || [])
      .map(d => d.ManagementDate ? dayjs(d.ManagementDate).format('YYYY-MM-DD') : null)
      .filter((d): d is string => !!d); // 過濾 null

    let selectedDate: string | null = null;

    while (true) {
      const { isConfirmed, value } = await this.sweetAlertService.showDatePicker('請選擇管理日期', '管理日期');

      if (!isConfirmed || !value) return; // 使用者取消

      const date = dayjs(value).format('YYYY-MM-DD');

      if (existingDates.includes(date)) {
        await this.sweetAlertService.showWarning('該管理日期已存在，請重新選擇');
        continue;
      }

      selectedDate = date;
      break;
    }

    const newItem = {
      MgmtDate: selectedDate,
    };

    this.dialog.open(CaseMgmtComponent, {
      width: '90vw',
      maxHeight: '90vh',
      panelClass: 'custom-dialog',
      data: {
        mode: 'add',
        ManagementDate: selectedDate
      }
    }).afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.refresh_data();
      }
    });
  }

  // async onAdd(): Promise<void> {
  //   // 取得目前所有已存在的「管理日期」
  //   const existingDates = (this.data || [])
  //     .map(d => {
  //       const dateItem = (d.mgmt_items || []).find((item: { title: string; }) => item.title === '管理日期');
  //       const rawDate = dateItem?.contain?.[0]?.date;
  //       return rawDate ? dayjs(rawDate).format('YYYY-MM-DD') : null;
  //     })
  //     .filter((d): d is string => !!d); // 過濾 null

  //   let selectedDate: string | null = null;

  //   while (true) {
  //     const { isConfirmed, value } = await this.sweetAlertService.showDatePicker('請選擇管理日期', '管理日期');

  //     if (!isConfirmed || !value) return; // 使用者取消

  //     const date = dayjs(value).format('YYYY-MM-DD');

  //     if (existingDates.includes(date)) {
  //       await this.sweetAlertService.showWarning('該管理日期已存在，請重新選擇');
  //       continue;
  //     }

  //     selectedDate = date;
  //     break;
  //   }

  //   const newItem = {
  //     MgmtDate: selectedDate, // ✅ 如果你要傳到下一層，也可以加上
  //   };

  //   this.dialog.open(CaseMgmtComponent, {
  //     width: '90vw',
  //     maxHeight: '90vh',
  //     panelClass: 'custom-dialog',
  //     data: {
  //       mode: 'add',
  //       ManagementDate: selectedDate // ✅ 傳遞選好的日期（可選）
  //     }
  //   }).afterClosed().subscribe(result => {
  //     if (result === 'refresh') {
  //       this.refresh_data();
  //     }
  //   });
  // }

  async onDelete(data: any): Promise<void> {
    // 顯示刪除確認視窗
    const confirm = await this.sweetAlertService.showConfirm(
      '刪除確認',
      '確定要刪除這筆資料嗎？'
    );

    // 使用者未確認則不執行後續動作
    if (!confirm.isConfirmed) return;

    try {
      // 呼叫後端刪除 API
      const result = await firstValueFrom(this.childCaseService.deleteMgmtForm({ CRID: data.CRID }));

      if (result === true) {
        // 刪除成功提示
        await this.sweetAlertService.showSuccess('資料刪除成功');
        this.refresh_data(); // 重新整理資料清單
      } else {
        // 刪除失敗訊息
        await this.sweetAlertService.showError('刪除失敗，請稍後再試');
      }
    } catch (error) {
      // 例外狀況提示
      console.error('刪除資料時發生錯誤:', error);
      await this.sweetAlertService.showError('刪除資料失敗，請稍後再試');
    }
  }

  back() {

    // 清空暫存資料
    this.data = [];

    // 清除Storge資料
    this.childCaseService.clearChildCaseInfo();

    // 導航回 /organManagement
    this.router.navigateByUrl('/childCaseManagement');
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

  goToLastPage() {
    this.currentPage = this.totalPages;
  }

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }
  //#endregion
}
