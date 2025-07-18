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
import { ChildCaseInquiryComponent } from '../../child-case-inquiry/child-case-inquiry.component'; // 請依實際路徑調整
import dayjs from 'dayjs';

interface CodeDtl {
  name: string;
  value: string;
}

interface CaseItem {
  KidsName: string;
  ChildIdno: string;
  BirthDay: string;
  VisitDate: string;
  VisitFormName: string;
}

@Component({
  selector: 'app-homeVisitRecord',
  templateUrl: './homeVisitRecord.component.html',
  styleUrl: './homeVisitRecord.component.scss',
})
export class HomeVisitRecordComponent implements OnInit {
  start = false;
  OrganSno: string | null = null;

  user_obj: any = {};
  data_import: any = {}
  data: any[] = [];
  caseList: any[] = [];
  Organ_list: any[] = [];

  UserRoleType_list: CodeDtl[] = [];
  AccountStatus_list: CodeDtl[] = [];

  organData: any
  ChildCaseData: any;
  visitList: any[] = [];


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

        // 取得資料
        await this.get_code_id('USER_ROLE_TYPE');
        await this.get_code_id('ACCOUNT_STATUS');

        // 更新表單資料
        this.getChildInfo();
        this.form_item_init();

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
      const visitList = await firstValueFrom(
        this.childCaseService.getVisitList({ CaseID: this.ChildCaseData.CaseID })
      );
      this.visitList = visitList ?? []; // 存到元件變數（可根據你目前使用邏輯調整）
      return this.visitList
    } catch (error) {
      console.error('取得訪視資料失敗:', error);
      this.visitList = [];
      return this.visitList
    }
  }

  async refresh_data() {
    this.caseList = await this.get_data() as any[];
    this.data = this.caseList.flatMap(item => item.visitForm ?? []);
    console.log(this.data)
  }

  async form_item_init() {


    // 先使用 patchValue 來更新整個表單
    // this.Form.patchValue(this.data[0], { emitEvent: false });
  }

  getChildInfo(): void {
    if (!this.ChildCaseData) return;

    const { KidsName, ChildIdno, BirthDay: rawBirthDay } = this.ChildCaseData;

    if (!rawBirthDay) return;

    const date = new Date(rawBirthDay);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const BirthDay = `${yyyy}/${mm}/${dd}`;

    this.childInfoForm.patchValue(
      { KidsName, ChildIdno, BirthDay },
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
      const { isConfirmed, value } = await this.sweetAlertService.showDatePicker('請選擇訪視日期');

      if (!isConfirmed || !value) return; // 使用者取消

      const date = dayjs(value).format('YYYY-MM-DD');

      if (visitDates.includes(date)) {
        await this.sweetAlertService.showWarning('該訪視日期已存在，請重新選擇');
        continue;
      }

      selectedDate = date;
      break;
    }

    const { KidsName, ChildIdno, BirthDay } = this.childInfoForm.value;

    const newItem = {
      VisitDate: selectedDate,
    };

    this.dialog.open(ChildCaseInquiryComponent, {
      width: '90vw',
      maxHeight: '90vh',
      panelClass: 'custom-dialog',
      data: {
        mode: 'add',
        KidsName,
        ChildIdno,
        BirthDay,
        VisitDate: selectedDate
      }
    }).afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.refresh_data();
      }
    });
  }

  onEdit(item: any): void {
    const { KidsName, ChildIdno, BirthDay } = this.childInfoForm.value;

    this.dialog.open(ChildCaseInquiryComponent, {
      width: '90vw',
      maxHeight: '90vh',
      panelClass: 'custom-dialog',
      data: {
        mode: 'edit',
        KidsName,
        ChildIdno,
        BirthDay,
        visitFormItem: item
      }
    }).afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.refresh_data();
      }
    });
  }


  // onEdit(mode: string, item: any) {
  //   let data_import: any;

  //   if (mode === 'edit') {
  //     data_import = {
  //       ...item,
  //       mode: 'edit'
  //     };
  //   } else {
  //     data_import = {
  //       mode: 'add'
  //     };
  //   }

  //   // 把 Form 拆解
  //   const { KidsName, ChildIdno, BirthDay } = this.childInfoForm.value;

  //   this.dialog.open(ChildCaseInquiryComponent, {
  //     width: '90vw',
  //     maxHeight: '90vh',
  //     panelClass: 'custom-dialog',
  //     data: {
  //       mode: mode,
  //       KidsName,
  //       ChildIdno,
  //       BirthDay,
  //       visitFormItem: item  // 👈 把整個 item 傳過去
  //     }
  //   })
  //     .afterClosed()
  //     .subscribe(result => {
  //       if (result === 'refresh') {
  //         this.refresh_data(); // ✅ 重新抓資料的函式
  //       }
  //     });
  // }

  async onDelete(VisitID: string): Promise<void> {
    const CaseID = this.caseList[0].CaseID;
    console.log(this.data)

    const confirm = await this.sweetAlertService.showConfirm(
      '刪除確認',
      '確定要刪除這筆訪視紀錄嗎？'
    );

    if (!confirm.isConfirmed) return;

    try {
      const result = await firstValueFrom(this.childCaseService.deleteVisitForm(CaseID, VisitID));

      if (result === true) {
        await this.sweetAlertService.showSuccess('訪視表刪除成功');
        this.refresh_data(); // ✅ 建議確認這會重新載入訪視清單
      } else {
        await this.sweetAlertService.showError('刪除失敗，請稍後再試');
      }
    } catch (error) {
      console.error('刪除訪視時發生錯誤:', error);
      await this.sweetAlertService.showError('刪除訪視表失敗，請稍後再試');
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

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }
  //#endregion
}
