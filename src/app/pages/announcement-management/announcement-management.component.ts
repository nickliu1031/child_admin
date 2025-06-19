import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-announcement-management',
  templateUrl: './announcement-management.component.html',
  styleUrls: ['./announcement-management.component.scss']
})
export class AnnouncementManagementComponent {
  newsId = 1; // 假設固定只有一筆要管理
  content = '';
  message = '';

  constructor(private http: HttpClient) {
    this.loadContent();
  }

  loadContent() {
    this.http.post<any>('/admin/api/news/find', { newsId: this.newsId }).subscribe({
      next: res => this.content = res.CONTENT || '',
      error: err => this.message = '載入失敗'
    });
  }

  saveContent() {
    this.http.post('/admin/api/news/updateContent', {
      newsId: this.newsId,
      content: this.content
    }).subscribe({
      next: () => this.message = '儲存成功！',
      error: () => this.message = '儲存失敗'
    });
  }
}
