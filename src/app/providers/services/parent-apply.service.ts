import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../../pages/auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class ParentApplyService {

  constructor(
    private http: HttpClient,
    private authService: AuthService,
  ) { }

  queryCase(data_import: any): Observable<any> {
    return this.http.get('/api/applyjoincontact/findhosp', {
      params: {
        hospCode: this.authService.get_usr_obj().priorityHospcode,
        caseNumber: data_import.ContacCaseNO,
      },
    });
  }

  search(searchParams: any): Observable<any> {
    return this.http.post(`/api/applyjoincontact/search`, searchParams);
  }
}
