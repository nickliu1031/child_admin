import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CommonService } from '../../providers/services/common.service';
import { AuthService } from '../../pages/auth/auth.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class ParentApplyService {

  constructor(
    private commonService: CommonService,
    private http: HttpClient,
    private authService: AuthService,
    private router: Router,
  ) { }

  queryCase(data_import: any): Observable<any> {
    return this.http.get('/api/applyjoincontact/findhosp', {
      params: {
        hospCode: this.authService.get_usr_obj().priorityHospcode,
        ProcessUnit: this.authService.get_usr_obj().ProcessUnit,
        caseNumber: data_import.ContacCaseNO,
      },
    }).pipe(
      catchError((error) => {
        this.commonService.timeout_alert()
        return throwError(() => new Error('Failed to fetch case information.'));
      })
    );
  }

  search(searchParams: any): Observable<any> {
    return this.http.post(`/api/applyjoincontact/search`, searchParams).pipe(
      catchError((error) => {
        this.commonService.timeout_alert()
        return throwError(() => new Error('Failed to fetch search results. Please try again later.'));
      })
    );
  }

  hosp_update(searchParams: any): Observable<any> {
    searchParams['useraccount'] = this.authService.get_usr_obj().useraccount;
    return this.http.post(`/api/applyjoincontact/updateApplyJoinContactCaseAcceptList`, searchParams).pipe(
      catchError((error) => {
        if (error.status === 401) {
          this.commonService.timeout_alert()
        } else {
          alert(error.statusText);
        }
        return throwError(() => new Error('Failed to fetch search results. Please try again later.'));
      })
    );
  }
}
