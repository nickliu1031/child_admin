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

  search(searchParams: any): Observable<any> {
    const params = new HttpParams({ fromObject: searchParams });  // 確保參數格式正確
    return this.http.get(`/admin/api/account/search`, { params: searchParams }).pipe(
      catchError((error) => {
        this.commonService.timeout_alert()
        return throwError(() => new Error('Failed to fetch search results. Please try again later.'));
      })
    );
  }

//   hosp_update(searchParams: any): Observable<any> {
//     const user: any = this.authService.get_usr_obj();

//     searchParams['accountId'] = user.accountId;
//     return this.http.post(`/admin/api/applyjoincontact/updateApplyJoinContactCaseAcceptList`, searchParams).pipe(
//       catchError((error) => {
//         if (error.status === 401) {
//           this.commonService.timeout_alert()
//         } else {
//           alert(error.statusText);
//         }
//         return throwError(() => new Error('Failed to fetch search results. Please try again later.'));
//       })
//     );
//   }

//   nextHosp(searchParams: any): Observable<any> {
//     return this.http.post('/admin/api/applyjoincontact/findNextHosp', searchParams).pipe(
//       catchError((error) => {
//         this.commonService.timeout_alert();
//         return throwError(() => new Error('Failed to fetch search results. Please try again later.'));
//       })
//     );
//   }  
}
