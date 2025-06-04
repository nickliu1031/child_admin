import { Injectable, isDevMode } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CommonService } from '../../providers/services/common.service';
import { AuthService } from '../../pages/auth/auth.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  constructor(
    private commonService: CommonService,
    private http: HttpClient,
    private authService: AuthService,
    private router: Router,

  ) { }
  private accountStorageKey = 'AccountInfo';

  setAccountInfo(data: any): void {
    sessionStorage.setItem(this.accountStorageKey, JSON.stringify(data));
  }

  getAccountInfo(): any | null {
    const raw = sessionStorage.getItem(this.accountStorageKey);
    return raw ? JSON.parse(raw) : null;
  }

  clearAccountInfo(): void {
    sessionStorage.removeItem(this.accountStorageKey);
  }

  // search(searchParams: any): Observable<any> {
  //   const params = new HttpParams({ fromObject: searchParams });  // 確保參數格式正確
  //   return this.http.get(`/admin/api/account/search`, { params: searchParams }).pipe(
  //     catchError((error) => {
  //       if (error.status === 401) {
  //         this.commonService.timeout_alert()
  //       } else {
  //         alert(error.statusText || error.message);
  //       }
  //       return throwError(() => new Error('Failed to fetch search results. Please try again later.'));
  //     })
  //   );
  // }
  search(searchParams: any): Observable<any> {
  return this.http.post(`/admin/api/account/search`, searchParams).pipe(
    catchError((error) => {
      if (error.status === 401) {
        this.commonService.timeout_alert();
      } else {
        alert(error.statusText || error.message);
      }
      return throwError(() => new Error('Failed to fetch search results. Please try again later.'));
    })
  );
}

}
