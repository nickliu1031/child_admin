import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDatepicker } from '@angular/material/datepicker';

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
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { CreditSearchViewComponent } from './credit_search_view/credit_search_view.component';
import { ExportToExcelService } from '../../providers/services/json-to-excel.service';
import { CommonService } from '../../providers/services/common.service';

export const YEAR_ONLY_FORMATS = {
  parse: { dateInput: 'YYYY' },
  display: {
    dateInput: 'YYYY',
    monthYearLabel: 'YYYY',
    dateA11yLabel: 'YYYY',
    monthYearA11yLabel: 'YYYY',
  },
};

interface CodeDtl {
  name: string;
  value: string;
}

@Component({
  selector: 'credit_search',
  templateUrl: './credit_search.component.html',
  styleUrls: ['./credit_search.component.scss'],
  providers: [
    { provide: MAT_DATE_FORMATS, useValue: YEAR_ONLY_FORMATS }
  ]
})
export class CreditSearchComponent implements OnInit {
  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  data: HospitalOrgan[] = [];
  user_obj: any = {};

  start = false;
  isDialogOpen = false; // 控制彈窗顯示
  selectedOrganType = ''; // 存儲選擇的類別


  credit_list: any = []; // 學分清單

  credit_year: string = '';

  credit_status = [
    {
      name: '未完成',
      value: '0'
    },
    {
      name: '已完成',
      value: '1'
    }
  ];

  division_list = [];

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
    private matDialog: MatDialog,
    private exportToExcelService: ExportToExcelService,
    private commonService: CommonService,
  ) { }

  //#region 初始化
  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 取得今年西元年並轉成民國年
      const currentYear = new Date().getFullYear();
      this.credit_year = (currentYear - 1911).toString();

      // 初始化登入用戶資料
      this.user_obj = this.authService.get_usr_obj();

      // role_type  6 只能查詢自己的資料 ??

      // 取得項目資料
      this.get_code_id('SPECIALTY_TYPE');

      // 預設查詢條件
      this.form_item_init();

      // 取得學分資料
      await this.onSearch();
    });
  }
  //#endregion

  async open_view_dialog(item: any) {
    const dialogRef = this.matDialog.open(CreditSearchViewComponent, {
      hasBackdrop: true,
      backdropClass: 'credit_view_backdrop',
      panelClass: 'credit_view_dialog',
      data: { item: item, credit_year: this.credit_year }
    });

    const dialogData: any = await lastValueFrom(dialogRef.afterClosed());

    if (!dialogData) {
      return;
    }
  }

  //#region 表單功能
  Form: any = this.fb.group({
    doc_name: [{ value: '', disabled: false }], // 醫師名稱
    OrganName: [{ value: '', disabled: false }], // 院所資料
    division: [{ value: null, disabled: false }], // 專科別
    credit_status: [{ value: null, disabled: false }], // 教育訓練狀態
    citycode: [null], // 縣市別
    other_sdate: [new Date(new Date().getFullYear(), 0, 1)],
    other_edate: [new Date(new Date().getFullYear(), 11, 31)],
  });

  FromClear() {
    const user = this.user_obj;

    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      doc_name: '',
      OrganName: '',
      division: null,
      credit_status: null
    });
  }

  form_item_init() {
    const user = this.user_obj;
    const roleType = user.role_type;

    // 確保（若需要重新套用）日期仍為當年度 1/1、12/31
    const currentYear = new Date().getFullYear();
    this.Form.patchValue({
      other_sdate: new Date(currentYear, 0, 1),
      other_edate: new Date(currentYear, 11, 31),
    });

    // 根據角色設定表單
    if (roleType === '3' || roleType === '4') {
      // 衛生局：只能查詢自己轄區
      this.Form.patchValue({ citycode: user.userCitycode });
      this.Form.get('citycode')?.disable();
    } else if (roleType === '5') {
      // 院所：只能查詢自己院所
      this.Form.patchValue({ OrganName: user.userHospcode });
      this.Form.get('OrganName')?.disable();
    } else if (roleType === '6' || roleType === '7') {
      // 綁定醫師：只能查詢自己
      this.Form.patchValue({ doc_name: user.useraccount });
      this.Form.get('doc_name')?.disable();
    }
  }
  //#endregion

  chooseStartYear(normalizedYear: Date, datepicker: MatDatepicker<Date>) {
    const year = normalizedYear.getFullYear();
    // 起年設為當年第一天 (如僅需年份可改存 year)
    this.Form.get('other_sdate')?.setValue(new Date(year, 0, 1));
    datepicker.close();
  }

  chooseEndYear(normalizedYear: Date, datepicker: MatDatepicker<Date>) {
    const year = normalizedYear.getFullYear();
    // 迄年設為當年最後一天 (僅需年份可改存 year)
    this.Form.get('other_edate')?.setValue(new Date(year, 11, 31));
    datepicker.close();
  }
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
        if (code_id === 'SPECIALTY_TYPE') {
          this.division_list = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }
  //#endregion

  //#region 按鈕相關功能
  async onSearch(): Promise<void> {
    //清除舊資料
    this.credit_list = [];
    this.goToFirstPage();

    this.loadingService.OpenLoading();
    try {
      const data_import = this.Form.getRawValue();
      const sYearCtrl = this.Form.get('other_sdate')?.value;
      const eYearCtrl = this.Form.get('other_edate')?.value;
      data_import.other_sdate = sYearCtrl ? new Date(sYearCtrl).getFullYear() : null;
      data_import.other_edate = eYearCtrl ? new Date(eYearCtrl).getFullYear() : null;

      const response = await firstValueFrom(this.commonApiService.get_credit(data_import));
      this.credit_list = response || [];

    } catch (error) {
      console.error('查詢失敗:', error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }



  exportData() {
    const selectedData = this.credit_list;
    if (selectedData.length <= 0) {
      return;
    }

    this.loadingService.OpenLoading();
    this.exportToExcelService.exportToExcel(selectedData, this.commonService.getTodayDate('yyyy/mm/dd'));
    this.loadingService.CloseLoading();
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
        OrganName: item.OrganName,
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
        OrganName: item.OrganName,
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
    return this.credit_list.length > 0 ? Math.ceil(this.credit_list.length / this.pageSize) : 1;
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

  goToLastPage() {
    this.currentPage = this.totalPages;
  }

  get pagedData() {
    if (!this.credit_list || this.credit_list.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.credit_list.slice(startIndex, endIndex);
  }
  //#endregion

}
