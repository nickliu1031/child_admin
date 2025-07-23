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
import { ChildHealthRecordComponent } from '../../child-health-record/child-health-record.component';

interface CodeDtl {
  name: string;
  value: string;
}

interface CaseItem {
  KidsName: string;
  ChildIdno: string;
  BirthDay: string;
}

@Component({
  selector: 'app-preventiveCare',
  templateUrl: './preventiveCare.component.html',
  styleUrl: './preventiveCare.component.scss',
})
export class PreventiveCareComponent implements OnInit {
  start = false;
  OrganSno: string | null = null;

  user_obj: any = {};
  data_import: any = {}
  data: any[] = [];
  Organ_list: any[] = [];

  UserRoleType_list: CodeDtl[] = [];
  AccountStatus_list: CodeDtl[] = [];

  ChildCaseData: any;

  // caseList: CaseItem[] = [
  //   {
  //     KidsName: '胡小明',
  //     ChildIdno: 'A123456789',
  //     BirthDay: '2025-05-01'
  //   },
  //   {
  //     KidsName: '周小華',
  //     ChildIdno: 'B123456789',
  //     BirthDay: '2024-01-01'
  //   },
  //   {
  //     KidsName: '林小美',
  //     ChildIdno: 'C123456789',
  //     BirthDay: '2025-04-10'
  //   },
  //   {
  //     KidsName: '劉小強',
  //     ChildIdno: 'D123456789',
  //     BirthDay: '2025-01-01'
  //   },
  //   {
  //     KidsName: '何小安',
  //     ChildIdno: 'E123456789',
  //     BirthDay: '2024-10-01'
  //   }
  // ];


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
    private formBuilder: FormBuilder,
    private dialog: MatDialog,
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

        // 更新表單資料
        this.getChildInfo()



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
    age: '',
  });
  //#endregion

  //#region 獲取資料功能
  async get_data() {

  }

  getChildInfo(): void {
    if (!this.ChildCaseData) return;

    const { KidsName, ChildIdno, BirthDay: rawBirthDay } = this.ChildCaseData;

    if (!rawBirthDay) return;

    const age = this.commonService.getAgeString(rawBirthDay)

    this.data = [{ KidsName, ChildIdno, age }];

  }

  checkid(): boolean {
    if (this.ChildCaseData.ChildIdno === 'A122004245') {
      return true
    }
    return false
  }
  //#endregion

  //#region 按鈕相關功能
  onAdd() {

  }

  back() {
    // 清空暫存資料
    this.data = [];

    // 清除Storge資料
    this.childCaseService.clearChildCaseInfo();

    // 導航回 /organManagement
    this.router.navigateByUrl('/childCaseManagement');
  }

  onEdit(item: any): void {

    // 假資料範例
    const fakeFormItem = {
      VisitID: 'V123456',
      templateId: 'T001',
      title: '第1次健康檢查',
      KidsName: item.KidsName || '謝小弟',
      ChildIdno: item.ChildIdno || 'A122004245',
      BirthDay: '2023-12-31',
      VisitDate: '2025-07-23',
      VisitDistance: '1',
      note: '',
      questions: [
        { number: 1, category: '健康', question: '是否有咳嗽？', type: 'radio', answer: '', required: true },
        { number: 2, category: '發展', question: '是否會自己走路？', type: 'radio', answer: '', required: false },
        { number: 3, category: '備註', question: '其他說明', type: 'text', answer: '', required: false }
      ],
      remarkInfo: { title: '請填寫不適用原因', answer: '' },
      check_items: [
        { key: 'item1', label: '視力檢查', checked: false, remarks: '' },
        { key: 'item2', label: '聽力檢查', checked: false, remarks: '' }
      ]
    };

    const { KidsName, ChildIdno, BirthDay } = this.childInfoForm.value;

    this.dialog.open(ChildHealthRecordComponent, {
      width: '60vw',
      maxHeight: '90vh',
      panelClass: 'custom-dialog',
      data: {
        mode: 'edit',
        KidsName,
        ChildIdno,
        BirthDay,
        FormItem: fakeFormItem
      }
    }).afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.refresh_data();
      }
    });
  }

  //#endregion


  //#region 取得資料
  async refresh_data() {
    // this.caseList = await this.get_data() as any[];
    // this.data = this.caseList.flatMap(item => item.visitForm ?? []);
  }

  // getChildInfo(): void {
  //   if (!this.ChildCaseData) return;

  //   const { KidsName, ChildIdno, BirthDay: rawBirthDay } = this.ChildCaseData;

  //   if (!rawBirthDay) return;

  //   const date = new Date(rawBirthDay);
  //   const yyyy = date.getFullYear();
  //   const mm = String(date.getMonth() + 1).padStart(2, '0');
  //   const dd = String(date.getDate()).padStart(2, '0');
  //   const BirthDay = `${yyyy}-${mm}-${dd}`;

  //   this.childInfoForm.patchValue(
  //     { KidsName, ChildIdno, BirthDay },
  //     { emitEvent: false }
  //   );
  // }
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
