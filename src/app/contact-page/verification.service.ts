
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VerificationService {
  private apiUrl = 'http://localhost:3000/api/send-code'; // 替換為你的後端 API 地址

  constructor(private http: HttpClient) {}

  sendVerificationCode(contact: string): Observable<any> {
    return this.http.post(this.apiUrl, { contact });
  }
}
