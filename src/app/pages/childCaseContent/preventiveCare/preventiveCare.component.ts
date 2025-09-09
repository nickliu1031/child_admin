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

  user_obj: any = {};
  data: any[] = [];
  caseList: any[] = [];

  ChildCaseData: any;
  healthList: any[] = [];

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

        // 取得表單資料
        this.refresh_data();

        // 更新表單資料
        this.updateChildInfo()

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
    age: ''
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
      const health_list = await firstValueFrom(
        this.childCaseService.getHealthList({ CaseID: this.ChildCaseData.CaseID })
      );
      this.healthList = health_list ?? []; // 存到元件變數（可根據你目前使用邏輯調整）
      return this.healthList
    } catch (error) {
      console.error('取得訪視資料失敗:', error);
      this.healthList = [];
      return this.healthList
    }
  }

  async refresh_data() {
    this.caseList = await this.get_data() as any[];
    this.data = this.caseList.flatMap(item => item.healthForm ?? []);
  }

  updateChildInfo(): void {
    if (!this.ChildCaseData) return;

    const { KidsName, ChildIdno, BirthDay: rawBirthDay } = this.ChildCaseData;

    if (!rawBirthDay) return;

    const age = this.commonService.getAgeString(rawBirthDay)

    this.data = [{ KidsName, ChildIdno, age }];
    this.childInfoForm.patchValue({ KidsName, ChildIdno, age }, { emitEvent: false });
  }

  checkid(): boolean {
    if (this.ChildCaseData.ChildIdno === 'A122004245') {
      return true
    }
    return false
  }
  //#endregion

  //#region 按鈕相關功能
  onEdit(FormNo: any): void {
    // 取得目前按鈕的 class
    const btnClass = this.getBtnClass(FormNo);

    // 只有綠色（btn btn-green）才可開啟 dialog
    if (btnClass !== 'btn btn-green') {
      // 灰色（btn btn-view）按鈕不能點開 dialog
      return;
    }

    // 遍歷所有 healthList 的 HealthForm，找到第一個符合 FormNo 的資料
    let formItem = {};
    if (Array.isArray(this.healthList)) {
      for (const caseObj of this.healthList) {
        if (Array.isArray(caseObj.HealthForm)) {
          const found = caseObj.HealthForm.find((item: any) => item.FormNo === FormNo);
          if (found) {
            formItem = found;
            break;
          }
        }
      }
    }

    this.dialog.open(ChildHealthRecordComponent, {
      width: '60vw',
      maxHeight: '90vh',
      panelClass: 'custom-dialog',
      data: {
        mode: 'edit',
        FormItem: formItem
      }
    }).afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.refresh_data();
      }
    });
  }

  back() {
    // 清空暫存資料
    this.data = [];

    // 清除Storge資料
    this.childCaseService.clearChildCaseInfo();

    // 導航回 /organManagement
    this.router.navigateByUrl('/childCaseManagement');
  }

  getBtnClass(no: string): string {
    const healthForms = this.caseList && this.caseList.length > 0 ? (this.caseList[0].HealthForm || []) : [];
    const formNos = healthForms.map((f: any) => f.FormNo);
    return formNos.includes(no) ? 'btn btn-green' : 'btn btn-view';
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
