import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Program {
  groupName: string;
  programName: string;
  href: string;
  groupIcon: string;
}

@Injectable({
  providedIn: 'root',
})
export class SidebarService {
  constructor(private http: HttpClient) {}
  
  // 預設側邊欄為關閉狀態 (false)
  private sidebarVisible = new BehaviorSubject<boolean>(false);

  // Observable 給其他組件訂閱
  sidebarVisible$ = this.sidebarVisible.asObservable();

  // 切換側邊欄顯示狀態
  toggleSidebar() {
    this.sidebarVisible.next(!this.sidebarVisible.value);
  }

  // 手動關閉側邊欄
  closeSidebar() {
    this.sidebarVisible.next(false);
  }

  // 假設 API 返回一個 Program 清單
  getUserPrograms(accountId: number): Observable<Program[]> {
    return this.http.get<Program[]>(`/admin/api/user-programs/${accountId}`);
  }

}
