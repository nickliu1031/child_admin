import { Injectable, isDevMode } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CommonService } from '../../providers/services/common.service';
import { AuthService } from '../../pages/auth/auth.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class ParentApplyService {
  findNextHosp(form_values: any) {
    throw new Error('Method not implemented.');
  }

  constructor(
    private commonService: CommonService,
    private http: HttpClient,
    private authService: AuthService,
    private router: Router,
  ) { }

  findhosp(data_import: any): Observable<any> {
    const user: any = this.authService.get_usr_obj();

    return this.http.post('/admin/api/applyjoincontact/findhosp', {
      hospCode: user.userHospcode,
      ProcessUnit: user.ProcessUnit,
      caseNumber: data_import.ContacCaseNO,
      caseAcceptListId: data_import.caseAcceptListId
    }).pipe(
      catchError((error) => {
        if (error.status === 401) {
          this.commonService.timeout_alert();
        } else {
          alert(error.statusText || error.message);
        }
        return throwError(() => new Error('Failed to fetch case information.'));
      })
    );
  }

  findbureau(data_import: any): Observable<any> {
    const user: any = this.authService.get_usr_obj();

    return this.http.post('/admin/api/applyjoincontact/findbureau', {
      hospCode: user.userHospcode,
      ProcessUnit: user.ProcessUnit,
      caseNumber: data_import.ContacCaseNO,
    }).pipe(
      catchError((error) => {
        if (error.status === 401) {
          this.commonService.timeout_alert();
        } else {
          alert(error.statusText || error.message);
        }
        return throwError(() => new Error('Failed to fetch case information.'));
      })
    );
  }

  findbureauAdmin(data_import: any): Observable<any> {
    const user: any = this.authService.get_usr_obj();

    return this.http.post('/admin/api/applyjoincontact/findbureauAdmin', {
      hospCode: user.userHospcode,
      ProcessUnit: user.ProcessUnit,
      caseNumber: data_import.ContacCaseNO,
    }).pipe(
      catchError((error) => {
        if (error.status === 401) {
          this.commonService.timeout_alert();
        } else {
          alert(error.statusText || error.message);
        }
        return throwError(() => new Error('Failed to fetch case information.'));
      })
    );
  }

  search(searchParams: any): Observable<any> {
    return this.http.post(`/admin/api/applyjoincontact/search`, searchParams).pipe(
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

  findOldCase(oldCaseId: string): Observable<any> {
    return this.http.post('/admin/api/applyjoincontact/findOldCase',
      {
        OldCaseID: oldCaseId
      }
    );
  }

  findOldCaseAdmin(searchParams: any): Observable<any> {
    return this.http.post(`/admin/api/applyjoincontact/findOldCaseAdmin`, searchParams).pipe(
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

  hosp_update(searchParams: any): Observable<any> {
    const user: any = this.authService.get_usr_obj();

    searchParams['useraccount'] = user.useraccount;
    return this.http.post(`/admin/api/applyjoincontact/updateApplyJoinContactCaseAcceptList`, searchParams).pipe(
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

  hosp_update_admin(searchParams: any): Observable<any> {
    const user: any = this.authService.get_usr_obj();

    searchParams['useraccount'] = user.useraccount;
    return this.http.post(`/admin/api/applyjoincontact/updateApplyJoinContactCaseAcceptListAdmin`, searchParams).pipe(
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

  nextHosp(searchParams: any): Observable<any> {
    return this.http.post('/admin/api/applyjoincontact/findNextHosp', searchParams).pipe(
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

}
