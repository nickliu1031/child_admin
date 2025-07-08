import { Component, OnInit, ChangeDetectionStrategy, Inject, ChangeDetectorRef } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LoadingService } from '../../../providers/services/loading.service';
import { AppInitializationService } from '../../../providers/services/app-initialization';
import { CommonApiService } from '../../../providers/services/common-api.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'credit_search_view',
  templateUrl: './credit_search_view.component.html',
  styleUrls: ['./credit_search_view.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreditSearchViewComponent implements OnInit {
  start = false;


  constructor(
    private loadingService: LoadingService,
    private changeDetectorRef: ChangeDetectorRef,
    private commonApiService: CommonApiService,
    private appInitializationService: AppInitializationService,
    private matDialogRef: MatDialogRef<CreditSearchViewComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.year = data.credit_year;
    this.credit = data.item;
  }

  year = '';
  credit: any = [];
  credit_count: number = 0;
  curses: any = [];

  //#region 初始化
  async ngOnInit() {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        this.loadingService.OpenLoading();

        await this.get_data();

      } catch (error) {
        console.error('初始化過程中發生錯誤:', error);

      } finally {
        this.loadingService.CloseLoading();
      }

      this.start = true;
      this.changeDetectorRef.detectChanges();
    });
  }
  //#endregion

  async get_data() {
    const data_import = {
      account: this.credit.doctorId
    };
    const res = await firstValueFrom(this.commonApiService.get_courses(data_import));
    this.curses = res;
    this.credit_count = this.curses.reduce((sum: number, item: any) => sum + item.credits, 0);
  }

  close() {
    this.matDialogRef.close();
  }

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

  goToFirstPage() {
    this.currentPage = 1;  // 設定回到第1頁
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
