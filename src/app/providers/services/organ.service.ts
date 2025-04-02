import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, of, throwError } from 'rxjs';
import { AuthService } from '../../pages/auth/auth.service';
import { CommonService } from '../../providers/services/common.service';


@Injectable({
  providedIn: 'root'
})
export class OrganService {
  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private commonService: CommonService,
  ) { }
  setOrganName(name: string) {
    sessionStorage.setItem('OrganName', name);
  }

  getOrganName(): string | null {
    return sessionStorage.getItem('OrganName');
  }

  setOrganCode(code: string) {
    sessionStorage.setItem('OrganCode', code);
  }

  getOrganCode(): string | null {
    return sessionStorage.getItem('OrganCode');
  }

  setOrganSno(code: string) {
    sessionStorage.setItem('OrganSno', code);
  }

  getOrganSno(): string | null {
    return sessionStorage.getItem('OrganSno');
  }

  setOrganRole(code: string) {
    sessionStorage.setItem('OrganRole', code);
  }

  getOrganRole(): string | null {
    return sessionStorage.getItem('OrganRole');
  }

  clearOrganData() {
    sessionStorage.removeItem('OrganName');
    sessionStorage.removeItem('OrganCode');
    sessionStorage.removeItem('OrganSno');
    sessionStorage.removeItem('OrganRole');
  }

  organ_update(searchParams: any): Observable<any> {
    const user: any = this.authService.get_usr_obj();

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
    const organCode = this.getOrganCode();
    const organName = this.getOrganName();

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
