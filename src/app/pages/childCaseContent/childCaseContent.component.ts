import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-childCaseContent',
  templateUrl: './childCaseContent.component.html',
  styleUrl: './childCaseContent.component.scss',
})
export class ChildCaseContentComponent implements OnInit {
  start = false;
  mode: string = '';
  selectedTab: string = 'HealthBureau';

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
    return this.router.url.includes('childCaseModify');
  }

  showTab2(): boolean {
    return this.router.url.includes('organAccountList');
  }

  showTab3(): boolean {
    return this.router.url.includes('organDoctorCheck');
  }

  showTab4(): boolean {
    return this.router.url.includes('organAccountAdded');
  }

  showTab5(): boolean {
    return this.router.url.includes('organAccounttest');
  }

  goModify(mode: string) {
    this.router.navigate(['/childCaseContent/childCaseModify'], { queryParams: { mode: mode } });
  }

  goAccountAdded(mode: string) {
    this.router.navigate(['/organContent/organAccountAdded'], { queryParams: { mode: mode } });
  }

}
