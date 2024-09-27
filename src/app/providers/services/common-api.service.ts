
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CommonApiService {
  private baseUrl = 'http://localhost:3000'; // 統一的後端 API 基本 URL

  constructor(private http: HttpClient) {}

  // 獲取家長居住城市清單
  getCityArea(): Observable<any> {
    return this.http.get(`${this.baseUrl}/cityarea`);
  }

  
}
