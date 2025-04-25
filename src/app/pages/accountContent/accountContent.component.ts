import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-accountContent',
  templateUrl: './accountContent.component.html',
  styleUrl: './accountContent.component.scss',
})
export class AccountContentComponent implements OnInit {
  start = false;
  mode: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe(() => {
      this.mode = this.route.snapshot.queryParams['mode'] || 'edit';
    });
  }

  ngOnInit(): void {
    this.start = true;
  }

  // 檢查當前路由是否包含特定路徑
  isActive(route: string): boolean {
    return this.router.url.includes(route);
  }

  // 各頁面顯示判斷
  showTab1(): boolean {
    return this.router.url.includes('accountAdded');
  }
}
