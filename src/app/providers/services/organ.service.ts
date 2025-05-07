import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, of, throwError } from 'rxjs';
import { AuthService } from '../../pages/auth/auth.service';
import { CommonService } from '../../providers/services/common.service';


@Injectable({
  providedIn: 'root'
})
export class OrganService {
  private organStorageKey = 'OrganInfo';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private commonService: CommonService,
  ) { }

  // === OrganInfo methods ===
  setOrganInfo(data: any): void {
    sessionStorage.setItem(this.organStorageKey, JSON.stringify(data));
  }

  getOrganInfo(): any | null {
    const raw = sessionStorage.getItem(this.organStorageKey);
    return raw ? JSON.parse(raw) : null;
  }

  clearOrganInfo(): void {
    sessionStorage.removeItem(this.organStorageKey);
  }

  organ_update(searchParams: any): Observable<any> {
    const user: any = this.authService.get_usr_obj();

    if (!user || !user.useraccount) {
      return throwError(() => new Error('使用者資訊錯誤，請重新登入'));
    }

    // 額外儲存的值
    searchParams['ModifyUser'] = user.useraccount;

    return this.http.post(`/admin/api/hospitalorgan/submit`, searchParams).pipe(
      catchError((error) => {
        if (error.status === 401) {
          this.commonService.timeout_alert()
        } else {
          alert(error.statusText || error.message);
        }
        return throwError(() => new Error('Failed to fetch search results. Please try again later.'));
      })
    );
  }

  changeStatus(searchParams: any): Observable<any> {
    const user: any = this.authService.get_usr_obj();

    // 額外儲存的值
    searchParams['ModifyUser'] = user.useraccount;

    return this.http.post(`/admin/api/hospitalorgan/changeStatus`, searchParams).pipe(
      catchError((error) => {
        if (error.status === 401) {
          this.commonService.timeout_alert()
        } else {
          alert(error.statusText || error.message);
        }
        return throwError(() => new Error('Failed to fetch search results. Please try again later.'));
      })
    );
  }

  // 新增方法，根據 OrganCode 和 OrganName 查詢資料
  getOrganByCodeAndName(): Observable<any> {
    const organData = this.getOrganInfo();
    const organCode = organData.OrganCode;
    const organName = organData.OrganName;

    if (!organCode || !organName) {
      return throwError(() => new Error('OrganCode or OrganName is missing.'));
    }

    // 建立查詢參數
    const params = { OrganCode: organCode, OrganName: organName };

    // 發送 GET 請求
    return this.http.get('/api/organ', { params }).pipe(
      catchError((error) => {
        if (error.status === 401) {
          this.commonService.timeout_alert();
        } else {
          alert(error.statusText || error.message);
        }
        return throwError(() => new Error('Failed to fetch organ data.'));
      })
    );
  }
}
