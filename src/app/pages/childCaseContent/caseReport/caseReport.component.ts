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
// import { ChildCaseInquiryComponent } from '../../child-case-inquiry/child-case-inquiry.component'; // 請依實際路徑調整
import { CaseReferralComponent } from '../../case-referral/case-referral.component'

interface CodeDtl {
  name: string;
  value: string;
}

interface CaseItem {
  KidsName: string;
  ChildIdno: string;
  BirthDay: string;
  TrackingDate: string;
  TrackingName: string;
  TrackingFromName: string;
}

@Component({
  selector: 'app-caseReport',
  templateUrl: './caseReport.component.html',
  styleUrl: './caseReport.component.scss',
})
export class CaseReportComponent implements OnInit {
  start = false;

  user_obj: any = {};
  data_import: any = {}
  data: any[] = [];

  ChildCaseData: any;

  // caseList: any[] = [];
  referralList: any[] = [];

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
      const referral_list = await firstValueFrom(
        this.childCaseService.getReferralList({ CaseID: this.ChildCaseData.CaseID })
      );
      this.referralList = referral_list ?? []; // 存到元件變數（可根據你目前使用邏輯調整）
      return this.referralList
    } catch (error) {
      console.error('取得訪視資料失敗:', error);
      this.referralList = [];
      return this.referralList
    }
  }

  async refresh_data() {
    const caseList = await this.get_data() as any[];
    this.data = caseList.map(item => {
      let reports: { reportDate: string, reportTitle: string }[] = [];

      // 牙齒塗氟
      if (item.ToothExcuteDate) {
        reports.push({
          reportDate: item.ToothExcuteDate,
          reportTitle: "牙齒塗氟"
        });
      }

      // 新生兒延長性黃疸
      if (item.JaundiceExcuteDate || item.CheckJaundice4) {
        let dateDisplay = item.CheckJaundice4 ? "出生後6個月停止追蹤" : item.JaundiceExcuteDate;
        reports.push({
          reportDate: dateDisplay,
          reportTitle: "新生兒延長性黃疸"
        });
      }

      // 疑似發展遲緩
      if (item.SDExcuteDate) {
        reports.push({
          reportDate: item.SDExcuteDate,
          reportTitle: "疑似發展遲緩"
        });
      }

      // 疑似脆弱家庭或無法聯繫/不當對待、疏忽
      if (item.SuspectedExcuteDate) {
        reports.push({
          reportDate: item.SuspectedExcuteDate,
          reportTitle: "疑似脆弱家庭或無法聯繫/不當對待、疏忽"
        });
      }

      // 如果你仍然需要 titleText 與 titleHtml，可以從 reports 組合回來
      const titleText = reports.map(r => `${r.reportDate} - ${r.reportTitle}`).join("\n");
      const titleHtml = titleText.replace(/\n/g, '<br>');

      return {
        ...item,
        reports,      // [{reportDate, reportTitle}, ...]
        titleText,    // 字串格式
        titleHtml     // html格式（如有需要）
      }
    });
  }

  // async refresh_data() {
  //   const caseList = await this.get_data() as any[];
  //   this.data = caseList.map(item => {
  //     let titles: string[] = [];

  //     // 牙齒塗氟
  //     if (item.ToothExcuteDate) {
  //       titles.push(`${item.ToothExcuteDate} - 牙齒塗氟`);
  //     }

  //     // 新生兒延長性黃疸
  //     if (item.JaundiceExcuteDate || item.CheckJaundice4) {
  //       let dateDisplay = item.CheckJaundice4 ? "出生後6個月停止追蹤" : item.JaundiceExcuteDate;
  //       titles.push(`${dateDisplay} - 新生兒延長性黃疸`);
  //     }

  //     // 疑似發展遲緩
  //     if (item.SDExcuteDate) {
  //       titles.push(`${item.SDExcuteDate} - 疑似發展遲緩`);
  //     }

  //     // 疑似脆弱家庭或無法聯繫/不當對待、疏忽
  //     if (item.SuspectedExcuteDate) {
  //       titles.push(`${item.SuspectedExcuteDate} - 疑似脆弱家庭或無法聯繫/不當對待、疏忽`);
  //     }

  //     // 換行符號處理成 <br>
  //     const titleText = titles.join("\n");
  //     const titleHtml = titleText.replace(/\n/g, '<br>');

  //     return {
  //       ...item,
  //       titleText,
  //       titleHtml
  //     }
  //   });
  // }

  // getFormTitle(items: any): string {
  //   const lines: string[] = [];

  //   items.forEach(item => {
  //     const date = item.date?.[0]?.trim();
  //     if (!date) return; // 無日期不處理

  //     const visibleTitles = (item.title ?? []).filter((t: any) => t.show === true);
  //     if (visibleTitles.length === 0) return; // 無顯示項跳過

  //     // 合併多個標題
  //     const titleText = visibleTitles.map((t: any) => t.text).join(' / ');
  //     lines.push(`${date} - ${titleText}`);
  //   });

  //   return lines.join('<br>'); // 多筆跳行顯示
  // }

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

  //#endregion

  //#region 按鈕相關功能
  back() {

    // 清空暫存資料
    this.data = [];

    // 清除Storge資料
    this.childCaseService.clearChildCaseInfo();

    // 導航回 /organManagement
    this.router.navigateByUrl('/childCaseManagement');
  }

  onEdit(item: any) {
    this.dialog.open(CaseReferralComponent, {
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

  onAdd() {
    this.dialog.open(CaseReferralComponent, {
      width: '90vw',
      maxHeight: '90vh',
      panelClass: 'custom-dialog',
      data: {
        mode: 'add',
      }
    }).afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.refresh_data();
      }
    });
  }

  async onDelete(ReferralID: string): Promise<void> {
    // const CaseID = this.caseList[0].CaseID;

    // const confirm = await this.sweetAlertService.showConfirm(
    //   '刪除確認',
    //   '確定要刪除這筆資料嗎？'
    // );

    // if (!confirm.isConfirmed) return;

    // try {
    //   const result = await firstValueFrom(this.childCaseService.deleteReferralForm(CaseID, ReferralID));

    //   if (result === true) {
    //     await this.sweetAlertService.showSuccess('資料刪除成功');
    //     this.refresh_data(); // ✅ 建議確認這會重新載入訪視清單
    //   } else {
    //     await this.sweetAlertService.showError('刪除失敗，請稍後再試');
    //   }
    // } catch (error) {
    //   console.error('刪除資料時發生錯誤:', error);
    //   await this.sweetAlertService.showError('刪除資料失敗，請稍後再試');
    // }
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
