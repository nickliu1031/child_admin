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
  selector: 'app-caseOverview',
  templateUrl: './caseOverview.component.html',
  styleUrl: './caseOverview.component.scss',
})
export class CaseOverviewComponent implements OnInit {
  start = false;
  OrganSno: string | null = null;

  user_obj: any = {};
  data_import: any = {}
  Organ_list: any[] = [];

  data: any[] = [];
  mgmtdata: any[] = [];
  visitdata: any[] = [];
  caredata: any[] = [];
  reportdata: any[] = [];

  UserRoleType_list: CodeDtl[] = [];
  AccountStatus_list: CodeDtl[] = [];

  organData: any
  ChildCaseData: any;

  caseMgmtList: any[] = [];
  caseReferralList: any[] = [];
  caseCareList: any[] = [];
  mgmt_list: any[] = [];
  visitList: any[] = [];
  referralList: any[] = [];
  caseList: any[] = [];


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

  //#region 欄位定義
  childInfoForm: any = this.formBuilder.group({
    KidsName: '',
    ChildIdno: '',
    BirthDay: '',
    Age: ''
  });
  //#endregion

  //#region 獲取資料功能
  getChildInfo(): void {
    if (!this.ChildCaseData) return;

    const { KidsName, ChildIdno, BirthDay: rawBirthDay } = this.ChildCaseData;

    if (!rawBirthDay) return;

    const date = new Date(rawBirthDay);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const BirthDay = `${yyyy}-${mm}-${dd}`;

    const Age = this.commonService.getAgeString(BirthDay)

    this.childInfoForm.patchValue(
      { KidsName, ChildIdno, BirthDay, Age },
      { emitEvent: false }
    );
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

  async refresh_data() {
    // 個案管理紀錄
    this.mgmtdata = await this.getMgmtData() as any[];

    // 居家訪視紀錄單
    this.visitdata = await this.getVisitData() as any[];

    // 個案通報轉介單
    this.reportdata = await this.getReportTitle();
  }

  getUserTypeName(): void {
    this.mgmtdata = this.mgmtdata.map((item) => {
      const status = this.AccountStatus_list.find(status => status.value === item.status);
      const statusName = status ? status.name : '-';

      return {
        ...item,
        statusName
      }
    });
  }

  getAccountTypeName(): void {
    this.mgmtdata = this.mgmtdata.map((item) => {
      const role_type = this.UserRoleType_list.find(type => type.value === item.role_type);
      const role_typeName = role_type ? role_type.name : '-';

      return {
        ...item,
        role_typeName
      }
    });
  }
  //#endregion

  //#region 個案管理紀錄
  async getMgmtData() {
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

  //#region 個案通報轉介單
  // async getReportTitle() {
  //   const caseList = await this.getReportData() as any[];
  //   this.data = caseList.map(item => {
  //     let reports: { reportDate: string, reportTitle: string }[] = [];

  //     // 牙齒塗氟
  //     if (item.ToothExcuteDate) {
  //       reports.push({
  //         reportDate: item.ToothExcuteDate,
  //         reportTitle: "牙齒塗氟"
  //       });
  //     }

  //     // 新生兒延長性黃疸
  //     if (item.JaundiceExcuteDate || item.CheckJaundice4) {
  //       let dateDisplay = item.CheckJaundice4 ? "出生後6個月停止追蹤" : item.JaundiceExcuteDate;
  //       reports.push({
  //         reportDate: dateDisplay,
  //         reportTitle: "新生兒延長性黃疸"
  //       });
  //     }

  //     // 疑似發展遲緩
  //     if (item.SDExcuteDate) {
  //       reports.push({
  //         reportDate: item.SDExcuteDate,
  //         reportTitle: "疑似發展遲緩"
  //       });
  //     }

  //     // 疑似脆弱家庭或無法聯繫/不當對待、疏忽
  //     if (item.SuspectedExcuteDate) {
  //       reports.push({
  //         reportDate: item.SuspectedExcuteDate,
  //         reportTitle: "疑似脆弱家庭或無法聯繫/不當對待、疏忽"
  //       });
  //     }

  //     // 如果你仍然需要 titleText 與 titleHtml，可以從 reports 組合回來
  //     const titleText = reports.map(r => `${r.reportDate} - ${r.reportTitle}`).join("\n");
  //     const titleHtml = titleText.replace(/\n/g, '<br>');

  //     return {
  //       ...item,
  //       reports,      // [{reportDate, reportTitle}, ...]
  //       titleText,    // 字串格式
  //       titleHtml     // html格式（如有需要）
  //     }
  //   });
  // }

  async getReportTitle() {
    const caseList = await this.getReportData() as any[];
    return caseList.map(item => {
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

      // 如有需要，仍可保留 titleText 與 titleHtml
      const titleText = reports.map(r => `${r.reportDate} - ${r.reportTitle}`).join("\n");
      const titleHtml = titleText.replace(/\n/g, '<br>');

      return {
        ...item,
        reports,      // [{reportDate, reportTitle}, ...]
        titleText,    // 字串格式
        titleHtml     // html格式（如有需要）
      };
    });
  }

  async getReportData() {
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

  // getReportTitle(items: any[]): string {
  //   const lines: string[] = [];

  //   items.forEach(item => {
  //     const date = item.date?.[0]?.trim();
  //     if (!date) return; // 無日期不處理

  //     const visibleTitles = (item.title ?? []).filter((t: any) => t.show === true);
  //     if (visibleTitles.length === 0) return; // 無顯示項跳過

  //     // 合併多個標題
  //     const titleText = visibleTitles.map((t: any) => t.text).join(' / ');
  //     lines.push(`${titleText}`);
  //   });

  //   return lines.join('<br>'); // 多筆跳行顯示
  // }

  // async getReportData() {
  //   // 原本的 case 資料
  //   this.ChildCaseData = this.childCaseService.getChildCaseInfo();

  //   if (!this.ChildCaseData?.CaseID) {
  //     return;
  //   }

  //   try {
  //     const referral_list = await firstValueFrom(
  //       this.childCaseService.getReferralList({ CaseID: this.ChildCaseData.CaseID })
  //     );
  //     this.referralList = referral_list ?? []; // 存到元件變數（可根據你目前使用邏輯調整）
  //     return this.referralList
  //   } catch (error) {
  //     console.error('取得訪視資料失敗:', error);
  //     this.referralList = [];
  //     return this.referralList
  //   }
  // }

  // getReportTitle(items: any[]): string {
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
  //#endregion

  //#region 居家訪視紀錄單
  async getVisitData() {
    // 原本的 case 資料
    this.ChildCaseData = this.childCaseService.getChildCaseInfo();

    if (!this.ChildCaseData?.CaseID) {
      return;
    }

    try {
      const visit_list = await firstValueFrom(
        this.childCaseService.getVisitList({ CaseID: this.ChildCaseData.CaseID })
      );
      this.visitList = visit_list ?? []; // 存到元件變數（可根據你目前使用邏輯調整）
      return this.visitList
    } catch (error) {
      console.error('取得訪視資料失敗:', error);
      this.visitList = [];
      return this.visitList
    }
  }

  //#endregion

  //#region 預防保健紀錄

  //#endregion

  //#region 按鈕相關功能
  addAccount() {
    // this.router.navigate(['/organContent/organDoctorCheck']);
    this.router.navigate(['/organContent/organAccountAdded'], { queryParams: { mode: 'add' } });
  }

  back() {
    // 清空暫存資料
    this.mgmtdata = [];

    // 清除Storge資料
    this.childCaseService.clearChildCaseInfo();

    // 導航回 /organManagement
    this.router.navigateByUrl('/childCaseManagement');
  }

  // onEdit(item: any) {
  //   this.dialog.open(CaseMgmtComponent, {
  //     width: '90vw',
  //     maxHeight: '90vh',
  //     panelClass: 'custom-dialog',
  //     data: {
  //       mode: 'edit',
  //       FormItem: item
  //     }
  //   }).afterClosed().subscribe(result => {
  //     if (result === 'refresh') {
  //       this.refresh_data();
  //     }
  //   });
  // }

  // async onAdd(): Promise<void> {
  //   // 取得目前所有已存在的「管理日期」
  //   const existingDates = (this.mgmtdata || [])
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
  //       mgmtDate: selectedDate // ✅ 傳遞選好的日期（可選）
  //     }
  //   }).afterClosed().subscribe(result => {
  //     if (result === 'refresh') {
  //       this.refresh_data();
  //     }
  //   });
  // }

  // async onDelete(MgmtID: string): Promise<void> {
  //   const CaseID = this.caseList[0].CaseID;

  //   const confirm = await this.sweetAlertService.showConfirm(
  //     '刪除確認',
  //     '確定要刪除這筆資料嗎？'
  //   );

  //   if (!confirm.isConfirmed) return;

  //   try {
  //     const result = await firstValueFrom(this.childCaseService.deleteMgmtForm(CaseID, MgmtID));

  //     if (result === true) {
  //       await this.sweetAlertService.showSuccess('資料刪除成功');
  //       this.refresh_data(); // ✅ 建議確認這會重新載入訪視清單
  //     } else {
  //       await this.sweetAlertService.showError('刪除失敗，請稍後再試');
  //     }
  //   } catch (error) {
  //     console.error('刪除資料時發生錯誤:', error);
  //     await this.sweetAlertService.showError('刪除資料失敗，請稍後再試');
  //   }
  // }

  getBtnClass(no: string): string {
    const healthForms = this.caseCareList && this.caseCareList.length > 0 ? (this.caseCareList[0].HealthForm || []) : [];
    const formNos = healthForms.map((f: any) => f.FormNo);
    return formNos.includes(no) ? 'btn btn-green' : 'btn btn-view';
  }
  //#endregion

  //#region 頁數切換功能
  pageSize = 10;  // 每頁顯示筆數
  currentPage = 1;  // 目前頁碼

  get totalPages() {
    return this.mgmtdata.length > 0 ? Math.ceil(this.mgmtdata.length / this.pageSize) : 1;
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
