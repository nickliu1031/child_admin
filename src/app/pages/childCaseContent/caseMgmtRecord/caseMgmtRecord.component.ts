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
      console.error('取得訪視資料失敗:', error);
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

  async form_item_init() {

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
    this.caseList = await this.get_data() as any[];
    this.data = this.caseList.flatMap(item => item.mgmt_form ?? []);

    // ✅ 針對每筆 referralForm 加上 formName
    this.data.forEach(item => {
      item.formDate = this.getFormDate(item.mgmt_items);
      item.formName = this.getFormTitle(item.mgmt_items);
      item.formRemark = this.getFormRemark(item.mgmt_items);
    });
  }

  getFormDate(items: any[]): string {
    const dateItem = items.find(item => item.title === '管理日期');

    if (!dateItem || !Array.isArray(dateItem.contain)) {
      return '';
    }

    const dateContent = dateItem.contain.find((c: { isdate: any; }) => c.isdate);

    return dateContent?.date?.trim() ?? '';
  }

  getFormTitle(items: any[]): string {
    const targetTitle = '管理方式(可複選)';
    const targetItem = items.find(item => item.title === targetTitle);

    if (!targetItem || !Array.isArray(targetItem.contain)) {
      return '';
    }

    // 取出有勾選的項目文字
    const selectedTexts = targetItem.contain
      .filter((c: { checked: boolean; }) => c.checked)
      .map((c: { input: boolean; answer: string; text: string; }) => {
        if (c.input && c.answer) {
          // 其他項目填有文字時顯示「其他：內容」
          return `其他：${c.answer}`;
        }
        return c.text?.replace('：', ''); // 去掉全形冒號（保持一致）
      });

    return selectedTexts.join('/');
  }

  getFormRemark(items: any[]): string {
    const remarkItem = items.find(item => item.title === '備註');

    if (!remarkItem || !Array.isArray(remarkItem.contain)) {
      return '';
    }

    const remarkContent = remarkItem.contain.find((c: { isremark: boolean; }) => c.isremark);

    return remarkContent?.remark?.trim() ?? '';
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
      .map(d => {
        const dateItem = (d.mgmt_items || []).find((item: { title: string; }) => item.title === '管理日期');
        const rawDate = dateItem?.contain?.[0]?.date;
        return rawDate ? dayjs(rawDate).format('YYYY-MM-DD') : null;
      })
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
      MgmtDate: selectedDate, // ✅ 如果你要傳到下一層，也可以加上
    };

    this.dialog.open(CaseMgmtComponent, {
      width: '90vw',
      maxHeight: '90vh',
      panelClass: 'custom-dialog',
      data: {
        mode: 'add',
        ManagementDate: selectedDate // ✅ 傳遞選好的日期（可選）
      }
    }).afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.refresh_data();
      }
    });
  }


  async onDelete(MgmtID: string): Promise<void> {
    const CaseID = this.caseList[0].CaseID;

    const confirm = await this.sweetAlertService.showConfirm(
      '刪除確認',
      '確定要刪除這筆資料嗎？'
    );

    if (!confirm.isConfirmed) return;

    try {
      const result = await firstValueFrom(this.childCaseService.deleteMgmtForm(CaseID, MgmtID));

      if (result === true) {
        await this.sweetAlertService.showSuccess('資料刪除成功');
        this.refresh_data(); // ✅ 建議確認這會重新載入訪視清單
      } else {
        await this.sweetAlertService.showError('刪除失敗，請稍後再試');
      }
    } catch (error) {
      console.error('刪除資料時發生錯誤:', error);
      await this.sweetAlertService.showError('刪除資料失敗，請稍後再試');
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
