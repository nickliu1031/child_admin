import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl } from '@angular/forms';
import { CommonService } from '../../../providers/services/common.service';
import { CommonApiService } from '../../../providers/services/common-api.service';
import { AuthService } from '../../auth/auth.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../../providers/services/app-initialization';
import { LoadingService } from '../../../providers/services/loading.service';
import { firstValueFrom } from 'rxjs';
import { SweetAlertService } from '../../../providers/services/sweetalert.service';
import { ChildCaseService } from './../../../providers/services/child-case.service';
import { MatDialog } from '@angular/material/dialog';
import { ChildCaseInquiryComponent } from '../../child-case-inquiry/child-case-inquiry.component';
import dayjs from 'dayjs';

@Component({
  selector: 'app-homeVisitRecord',
  templateUrl: './homeVisitRecord.component.html',
  styleUrl: './homeVisitRecord.component.scss',
})
export class HomeVisitRecordComponent implements OnInit {
  start = false;

  user_obj: any = {};
  data: any[] = [];
  caseList: any[] = [];

  ChildCaseData: any;
  visitList: any[] = [];


  constructor(
    private router: Router,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private appInitializationService: AppInitializationService,
    private loadingService: LoadingService,
    private sweetAlertService: SweetAlertService,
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

  async refresh_data() {
    // this.caseList = await this.get_data() as any[];
    this.data = await this.get_data() as any[];
    // this.data = this.caseList.flatMap(item => item.visitForm ?? []);
  }

  getChildInfo(): void {
    if (!this.ChildCaseData) return;
    const { KidsName, ChildIdno, BirthDay } = this.ChildCaseData;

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

  async onAdd(): Promise<void> {
    const visitDates = (this.data || []).map(v => dayjs(v.VisitDate).format('YYYY-MM-DD'));

    let selectedDate: string | null = null;

    while (true) {
      const { isConfirmed, value } = await this.sweetAlertService.showDatePicker('請選擇訪視日期', '訪視日期');

      if (!isConfirmed || !value) return; // 使用者取消

      const date = dayjs(value).format('YYYY-MM-DD');
      const today = dayjs().format('YYYY-MM-DD');

      // 新增：判斷選擇日期是否大於今日
      if (date > today) {
        await this.sweetAlertService.showWarning('選擇日期不可大於今日，請重新選擇');
        continue;
      }

      if (visitDates.includes(date)) {
        await this.sweetAlertService.showWarning('該訪視日期已存在，請重新選擇');
        continue;
      }

      selectedDate = date;
      break;
    }

    this.dialog.open(ChildCaseInquiryComponent, {
      width: '90vw',
      maxHeight: '90vh',
      panelClass: 'custom-dialog',
      data: {
        mode: 'add',
        VisitDate: selectedDate
      }
    }).afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.refresh_data();
      }
    });
  }

  onEdit(item: any): void {
    this.dialog.open(ChildCaseInquiryComponent, {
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

  async onDelete(data: any): Promise<void> {
    // 顯示刪除確認視窗
    const confirm = await this.sweetAlertService.showConfirm(
      '刪除確認',
      '確定要刪除這筆資料嗎？'
    );

    // 使用者未確認則不執行後續動作
    if (!confirm.isConfirmed) return;

    try {
      const data_import = {
        ...data,
        ModifyDate: new Date()
      };

      // 呼叫後端刪除 API
      const result = await firstValueFrom(this.childCaseService.deleteVisitForm(data_import));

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

  isRoleAllowAdded(): boolean {
    const role = this.user_obj?.role_type;
    return role !== '1' && role !== '2';
  }

  onHealthRecords(times: string) {
    console.log(times)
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
