import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ParentApplyService {

  constructor(private http: HttpClient) {}

  queryCase(caseNumber: string = '', caseVerificationCode: string = ''): Observable<any> {
    return this.http.get('/api/applyjoincontact/find', {
      params: {
        caseNumber: caseNumber,
        caseverificationCode: caseVerificationCode,
      },
    });
  }

  search(searchParams: any): Observable<any> {
    return this.http.post(`/api/applyjoincontact/search`, searchParams);
  }
  

//   // 儲存或更新 ApplyJoinContact 的資料
//   saveApplyJoinContact(data: any): Observable<any> {
//     return this.http.post(`/api/save-apply-join-contact`, data);
//   }
  
}
