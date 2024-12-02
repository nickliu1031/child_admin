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
  
  private sidebarVisible = new BehaviorSubject<boolean>(false);

  sidebarVisible$ = this.sidebarVisible.asObservable();

  toggleSidebar() {
    this.sidebarVisible.next(!this.sidebarVisible.value);
  }

  closeSidebar() {
    this.sidebarVisible.next(false);
  }

  // 假設 API 返回一個 Program 清單
  getUserPrograms(accountId: number): Observable<Program[]> {
    return this.http.get<Program[]>(`/admin/api/user-programs/${accountId}`);
  }

}
