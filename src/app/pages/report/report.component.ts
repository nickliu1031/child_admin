import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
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
  selector: 'report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.scss'],

})
export class ReportComponent implements OnInit {
  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  data: HospitalOrgan[] = [];
  user_obj: any = {};

  start = false;
  isDialogOpen = false; // 控制彈窗顯示
  selectedOrganType = ''; // 存儲選擇的類別

  credit_year: string = '';

  report_id: string = '';
  report_name: string = '';

  reports = [
    {
      name: '收案總數總表',
      value: 'R01'
    },
    {
      name: '個案結案理由統計',
      value: 'R02'
    },
    {
      name: '各區院所醫師及收案數統計',
      value: 'R03'
    },
    {
      name: '個案管理細項統計',
      value: 'R04'
    },
    {
      name: '通報轉介及居家訪視個案名單',
      value: 'R05'
    },
    {
      name: '團體衛教資料表統計',
      value: 'R06'
    },
    {
      name: '指定收案媒合狀況統計',
      value: 'R07'
    },
    {
      name: '個案行政審查狀態統計表',
      value: 'R08'
    },
    {
      name: '醫師轉介綁定歷程',
      value: 'R09'
    }
  ];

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
    private activatedRoute: ActivatedRoute,
  ) { }

  //#region 初始化
  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      // 取得今年西元年並轉成民國年
      const currentYear = new Date().getFullYear();
      this.credit_year = (currentYear - 1911).toString();

      // 初始化登入用戶資料
      this.user_obj = this.authService.get_usr_obj();

      // 監聽路由參數變化
      this.activatedRoute.paramMap.subscribe(paramMap => {
        const id = paramMap.get('id');
        if (id) {
          this.initReport(id);
        }
      });

      this.start = true;
    });
  }
  //#endregion

  initReport(id: string) {
    this.report_id = id;
    const name = this.reports.find((item: any) => item.value === this.report_id);
    if (name) this.report_name = name['name'];

    this.Form = this.fb.group({
      schedule: [{ value: 'pending', disabled: false }],
      careEnd: this.newDay,
      other_sdate: [{ value: '', disabled: true }],
      other_edate: [{ value: '', disabled: true }],
      doc_name: [{ value: '', disabled: false }],
      OrganName: [{ value: '', disabled: false }],
    });

    if (this.report_id === 'R08') {
      this.Form.get('other_sdate').enable();
      this.Form.get('other_edate').enable();
    }

    this.form_change();
  }

  //#region 表單功能
  Form: any;
  form_item_init() {
    const user = this.user_obj;
    const roleType = user.role_type;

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
  form_change() {
    this.Form.get('schedule')?.valueChanges.subscribe((value: string) => {
      if (value === 'pending') {
        this.Form.get('other_sdate').disable()
        this.Form.get('other_edate').disable()
      } else {
        this.Form.get('other_sdate').enable()
        this.Form.get('other_edate').enable()
      }
    });

  }
  //#endregion

  newDay = new Date(); // 取得今天日期
  lastYear = this.newDay.getFullYear(); // 民國今年 - 1 = 去年
  get today(): Date {
    return this.newDay;
  }
  get custom(): string {
    return `${this.lastYear}/9/30`;
  }
  get careStart(): string {
    const lastYear = this.newDay.getFullYear() - 1;
    return `${lastYear}/10/1`;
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
          // this.division_list = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }
  //#endregion

  //#region 按鈕相關功能
  async get_report() {
    const raw = this.Form.getRawValue();
    raw.careStart = this.careStart;
    raw.careEnd = this.formatDateToString(raw.careEnd);
    raw.other_sdate = this.formatDateToString(raw.other_sdate);
    raw.other_edate = this.formatDateToString(raw.other_edate);

    const data_import = {
      type: this.report_id,
      condition: raw,
      account: this.user_obj.username ?? ''
    };
    const res = await this.commonApiService.get_report(data_import);
  }
  //#endregion

  // 日期格式化函數
  formatDateToString(date: any): string {
    if (date instanceof Date) {
      const y = date.getFullYear();
      const m = date.getMonth() + 1;
      const d = date.getDate();
      return `${y}/${m}/${d}`;
    }
    return date;
  }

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
}
