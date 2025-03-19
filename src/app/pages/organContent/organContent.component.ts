import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-organContent',
  templateUrl: './organContent.component.html',
  styleUrl: './organContent.component.scss',
})
export class OrganContentComponent implements OnInit {
  start = false;
  selectedTab: string = 'HealthBureau';

  constructor(private router: Router) {
    const param = this.router.getCurrentNavigation()?.extras.state ?? {};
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
    return this.router.url.includes('organModify');
  }

  showTab2(): boolean {
    return this.router.url.includes('accountList');
  }

  showTab3(): boolean {
    return this.router.url.includes('doctorCheck');
  }

  showTab4(): boolean {
    return this.router.url.includes('accountAdded');
  }

  showTab5(): boolean {
    return this.router.url.includes('organAdded');
  }
}
