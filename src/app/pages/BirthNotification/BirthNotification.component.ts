// ...existing code...

import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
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
import { ExportToExcelService } from '../../providers/services/json-to-excel.service';
import { CommonService } from '../../providers/services/common.service';

interface CodeDtl {
  name: string;
  value: string;
}

@Component({
  selector: 'BirthNotification',
  templateUrl: './BirthNotification.component.html',
  styleUrls: ['./BirthNotification.component.scss'],

})
export class BirthNotificationComponent implements OnInit {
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

  lbw = [
    {
      name: '否',
      value: '0'
    },
    {
      name: '是',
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
      this.get_city();
      this.get_code_id('SPECIALTY_TYPE');

      // 預設查詢條件
      this.form_item_init();

      // 取得學分資料
      await this.onSearch();
    });
  }
  //#endregion

  async open_view_dialog(item: any) {
  }

  //#region 表單功能
  Form: any = this.fb.group({
    NBBIRTHADDRNAME: [{ value: null, disabled: false }],
    HOSTNAME: [{ value: '', disabled: false }],
    BirthDay1: [{
      value: (() => {
        const date = new Date();
        date.setMonth(date.getMonth() - 1);
        return date;
      })(), disabled: false
    }],
    BirthDay2: [{ value: new Date(), disabled: false }],
    lbw: [null]
  });

  FromClear() {
    const user = this.user_obj;

    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      doc_name: '',
      HOSTNAME: '',
      NBBIRTHADDRNAME: '',
      division: null,
      credit_status: null
    });

    const roleType = user.role_type;

    // Form清除後需要再把值塞回去
    if (roleType === '3' || roleType === '4') {
      // 衛生局：只能查詢自己轄區
      this.Form.patchValue({ NBBIRTHADDRNAME: user.userCitycode });
    } else if (roleType === '5') {
      // 院所：只能查詢自己院所
      this.Form.patchValue({ HOSTNAME: user.userHospcode });
    } else if (roleType === '6' || roleType === '7') {
      // 綁定醫師：只能查詢自己
      this.Form.patchValue({ doc_name: user.useraccount });
    }
  }

  form_item_init() {
    const user = this.user_obj;
    const roleType = user.role_type;

    // 根據角色設定表單
    if (roleType === '3' || roleType === '4') {
      // 衛生局：只能查詢自己轄區
      this.Form.patchValue({ NBBIRTHADDRNAME: user.userCitycode });
      this.Form.get('NBBIRTHADDRNAME')?.disable();
    } else if (roleType === '5') {
      // 院所：只能查詢自己院所
      this.Form.patchValue({ HOSTNAME: user.userHospcode });
      this.Form.get('HOSTNAME')?.disable();
    } else if (roleType === '6' || roleType === '7') {
      // 綁定醫師：只能查詢自己
      this.Form.patchValue({ doc_name: user.useraccount });
      this.Form.get('doc_name')?.disable();
    }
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
        if (code_id === 'SPECIALTY_TYPE') {
          this.division_list = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  get_city() {
    this.commonApiService.getCityArea().subscribe(
      (data) => {
        this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
        this.cityAreaB = data.filter((options: any) => options.areaType === 'B');
      },
      (error) => {
        console.error('Error fetching cityarea:', error);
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
      data_import.credit_year = this.credit_year;
      data_import.BirthDay1 = this.commonService.getTodayDate('yyyy-mm-dd', data_import.BirthDay1);
      data_import.BirthDay2 = this.commonService.getTodayDate('yyyy-mm-dd', data_import.BirthDay2);

      const response = await firstValueFrom(this.commonApiService.get_BirthNotification(data_import));
      this.credit_list = response || [];

    } catch (error) {
      console.error('查詢失敗:', error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  getStatus(item: any) {
    if(item.fh_ID && item.fh_GetCaseDate) {
      return '已完成收案'
    } else if (item.fh_ID && !item.fh_GetCaseDate) {
      return '已派案醫師未收案'
    } else {
      return '衛生局未派案'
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

  // 將身分證字號中間三碼遮蔽為***
  maskId(id: string): string {
    if (!id) return '';
    if (id.length < 6) return id.slice(0, 3) + '***'; // 長度不足還是遮到最後
    // 前3碼 + *** + 後面
    return id.slice(0, 3) + '***' + id.slice(6);
  }
}
