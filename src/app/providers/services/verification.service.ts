
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VerificationService {

  constructor(private http: HttpClient) {}

  sendverificationcode(email: string = ''): Observable<any> {
    // 調用後端 API 發送驗證碼
      return this.http.post(`/admin/api/verification/send-verification-code`, { email });
  }

  validateAndSave(data: any): Observable<any> {
    return this.http.post(`/admin/api/verification/submit`, data);
  }
}
