import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
import { AccountService } from '../../providers/services/account.service';
import { LoadingService } from '../../providers/services/loading.service';
import { finalize } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';

@Component({
  selector: 'app-account-Admin',
  templateUrl: './account-Admin.component.html',
  styleUrls: ['./account-Admin.component.scss'],

})
export class AccountAdminComponent implements OnInit {
 
  data: any = [];
  queryResultMessage = ''; // 查詢結果訊息
  
  constructor(
    private router: Router,
    private commonApiService: CommonApiService,
    private commonService: CommonService,
    private accountService: AccountService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private fb: FormBuilder,
  ) { }

  start = false;

  //頁數切換功能
  displayedColumns: string[] = ['account_id', 'unit_id', 'username', 'c_name', 'idno', 'email', 'cellphone', 'date_created', 'last_updated'];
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

  goToFirstPage() {
    this.currentPage = 1;  // 設定回到第1頁
  }

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }

  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;
    });
  }

  Form: any = this.fb.group({
    username: [{ value: '', disabled: false }], // 使用者帳號
    c_name: [{ value: '', disabled: false }], // 使用者名稱
    idno: [{ value: '', disabled: false }], // 使用者身分證
    email: [{ value: '', disabled: false }], // 使用者信箱
    cellphone: [{ value: '', disabled: false }], // 使用者電話
    date_created_sdate: [{ value: '', disabled: false }], // 創建日期(起始日)
    date_created_edate: [{ value: '', disabled: false }], // 創建日期(結束日)
    last_updated_sdate: [{ value: '', disabled: false }], // 更新日期(起始日)
    last_updated_ddate: [{ value: '', disabled: false }], // 更新日期(結束日)
  });

  onSearch(): void {
    this.data = [];
    this.loadingService.OpenLoading();
  
    const data_import = this.Form.getRawValue();  
  
    this.commonApiService.get_account_list_by(data_import).subscribe(
      (response: any) => {
        this.data = response;
      },
      (error) => {
        console.error('查詢失敗:', error);
      },
      () => {
        this.loadingService.CloseLoading(); // 關閉 Loading
      }
    );
    this.loadingService.CloseLoading();
  }


  FromClear() {  
    // 重置整個表單
    this.Form.reset();

    this.Form.patchValue({
      username: '',
      c_name: '',
      idno: '',
      email: '',
      cellphone: '',
      date_created_sdate: '',
      date_created_edate: '',
      last_updated_sdate: '',
      last_updated_ddate: '',
    });
    
    // 清空搜尋結果
    this.data = [];
  }

  formatDate(date: Date): string {
    if (!date) return '';
  
    // 創建新的 Date 物件，並將其設置為台灣時區
    const d = new Date(date);
  
    // 設定台灣時區 (UTC+8) 偏移
    const timezoneOffset = 8 * 60; // 台灣是 UTC+8
    const localDate = new Date(d.getTime() + timezoneOffset * 60 * 1000);
  
    // 返回 YYYY-MM-DD 格式
    return localDate.toISOString().split('T')[0];
  }

}
