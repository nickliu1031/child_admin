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

  // 新增/編輯幼兒基本資料
  showTab1(): boolean {
    return this.router.url.includes('childCaseModify');
  }

  // 個案總覽
  showTab2(): boolean {
    return this.router.url.includes('caseOverview');
  }

  // 個案管理紀錄
  showTab3(): boolean {
    return this.router.url.includes('caseMgmtRecord');
  }

  // 預防保健紀錄
  showTab4(): boolean {
    return this.router.url.includes('preventiveCare');
  }

  // 個案通報轉介單
  showTab5(): boolean {
    return this.router.url.includes('caseReport');
  }

  // 居家訪視紀錄單
  showTab6(): boolean {
    return this.router.url.includes('homeVisitRecord');
  }


  goModify(mode: string) {
    this.router.navigate(['/childCaseContent/childCaseModify'], { queryParams: { mode: mode } });
  }

  goAccountAdded(mode: string) {
    this.router.navigate(['/organContent/organAccountAdded'], { queryParams: { mode: mode } });
  }

}
