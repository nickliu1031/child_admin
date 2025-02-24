import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

interface DownloadItem {
  id: number;
  title: string;
  fileType: string[];
  publishDate: string;
  downloadUrl: string;
}

@Component({
  selector: 'app-parents-download',
  templateUrl: './parents-download.component.html',
  styleUrls: ['./parents-download.component.scss']
})
export class ParentsDownloadComponent implements OnInit {
  searchForm: FormGroup;
  downloadList: DownloadItem[] = [];
  currentPage = 1;
  totalPages = 40;
  totalItems = 397;
  goToPageNumber = 1;

  constructor(private fb: FormBuilder) {
    this.searchForm = this.fb.group({
      keyword: ['']
    });
  }

  start = false;

  ngOnInit() {
    this.start = true;

    // 初始化下載列表數據
    this.downloadList = [
      {
        id: 1,
        title: '幼兒專責醫師媒合平台操作手冊_v1.0(114縣市衛生局婦幼局版本)1140220_中心確認版',
        fileType: ['pdf'],
        publishDate: '2025-02-20',
        downloadUrl: 'assets/file/幼兒專責醫師媒合平台操作手冊_v1.0(114縣市衛生局婦幼局版本)1140220_中心確認版.pdf'
      },
      {
        id: 2,
        title: '幼兒專責醫師媒合平台操作手冊_v1.0(114醫療院所版本)1140220_中心確認版',
        fileType: ['pdf'],
        publishDate: '2025-02-20',
        downloadUrl: 'assets/file/幼兒專責醫師媒合平台操作手冊_v1.0(114醫療院所版本)1140220_中心確認版.pdf'
      },
      // ... 更多數據項目
    ];
  }

  onSearch() {
    // 實現搜尋邏輯
    const keyword = this.searchForm.get('keyword')?.value;
    console.log('搜尋關鍵字:', keyword);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      // 實現分頁邏輯
    }
  }

  goToSpecificPage() {
    if (this.goToPageNumber >= 1 && this.goToPageNumber <= this.totalPages) {
      this.currentPage = this.goToPageNumber;
      // 實現分頁邏輯
    }
  }
}