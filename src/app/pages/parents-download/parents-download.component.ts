import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AuthService } from '../auth/auth.service';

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
  user_obj: any = {};


  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
  ) {
    this.searchForm = this.fb.group({
      keyword: ['']
    });
  }

  start = false;

  data: any[] = [];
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

  ngOnInit() {
    this.start = true;

    // 初始化用戶資料
    this.user_obj = this.authService.get_usr_obj();
    const ProcessUnit = this.user_obj['ProcessUnit'];
    const user = this.authService.get_usr_obj();


    // 初始化下載列表數據
    if (
      user.role_type === '0' ||
      user.role_type === '1' ||
      user.role_type === '2' ||
      user.role_type === '3' ||
      user.role_type === '4'
    ) {
      this.data = [
        {
          id: 1,
          title: '幼兒專責醫師媒合平台操作手冊_v1.0(114縣市衛生局婦幼局版本)',
          fileType: ['pdf'],
          publishDate: '2025-02-20',
          downloadUrl: `./assets/file/幼兒專責醫師媒合平台操作手冊_v1.0(114縣市衛生局婦幼局版本)1140220_中心確認版.pdf`
        },
        {
          id: 2,
          title: '幼兒專責醫師媒合平台操作手冊_v1.0(114醫療院所版本)',
          fileType: ['pdf'],
          publishDate: '2025-02-20',
          downloadUrl: `./assets/file/幼兒專責醫師媒合平台操作手冊_v1.0(114醫療院所版本)1140220_中心確認版.pdf`
        },
        // ... 更多數據項目
      ];
    } else if (
      user.role_type === '5' ||
      user.role_type === '6'
    ) {
      this.data = [
        {
          id: 1,
          title: '幼兒專責醫師媒合平台操作手冊_v1.0(114醫療院所版本)',
          fileType: ['pdf'],
          publishDate: '2025-02-20',
          downloadUrl: `./assets/file/幼兒專責醫師媒合平台操作手冊_v1.0(114醫療院所版本)1140220_中心確認版.pdf`
        },
        // ... 更多數據項目
      ];
    }
  }


  onSearch() {
    // 實現搜尋邏輯
    const keyword = this.searchForm.get('keyword')?.value;
  }
}
