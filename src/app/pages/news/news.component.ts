import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';

export interface News {
  no: number;
  title: string;
  content: string;
  stDt: string;
  edDt: string;
  classCode: string;
  isShow: string;
}

const NEWS_DATA: News[] = [
  {no: 1, title: '系統維護', content: '於10/1號起每周五下午17:00-18:00進行系統維護!', stDt: '2024-01-01', edDt: '2025-01-01', classCode: '系統公告', isShow: '是',},
  {no: 2, title: '友善連結', content: '首頁友善連結可以供民眾快速連結到其他網站!', stDt: '2024-01-01', edDt: '2025-01-01', classCode: '民眾公告', isShow: '是',},
  {no: 3, title: '教育訓練說明會', content: '下禮拜五下午17:00-18:00進行教育訓練說明會!', stDt: '2024-01-01', edDt: '2025-01-01', classCode: '醫師公告', isShow: '是',},
   // 其他數據...
];

@Component({
  selector: 'app-news',
  templateUrl: './news.component.html',
  styleUrls: ['./news.component.scss']
})
export class NewsComponent implements OnInit {
  constructor(
    private router: Router,
  ){}
  displayedColumns: string[] = ['no', 'title', 'content', 'stDt', 'edDt','classCode', 'isShow', 'actions'];
  dataSource = new MatTableDataSource<News>(NEWS_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit() {
    this.dataSource.paginator = this.paginator;
  }

  onSearch(): void {
    
  }

  editNews(news: News) {
    this.router.navigate(['/newsContent', news.no]);
  }

  editNewsReturn(){
    this.router.navigate(['/news']);
  }

  addNews() {
    this.router.navigate(['/addNewsContent', ]);
  }
}

