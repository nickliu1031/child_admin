
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CityArea } from '../../../models/city-area.model';
import { HospitalOrgan } from '../../../models/hospital-organ.model';


@Injectable({
  providedIn: 'root',
})
export class CommonApiService {
  constructor(private http: HttpClient) {}

  // 獲取家長居住城市清單
  getCityArea(): Observable<any> {
    return this.http.get(`/api/cityarea`);
  }

  getHospitalOrganByAreaCode(areaCode: string): Observable<HospitalOrgan[]> {
    const params = new HttpParams().set('areaCode', areaCode); // 設定查詢參數
    return this.http.get<HospitalOrgan[]>(`/api/hospitalorgan/byareacode`, { params });
  }

  getQueryCase(caseNumber: string = '', caseVerificationCode: string = ''): Observable<any> {
    if (!caseNumber) {
      throw new Error('案件編號為必填項');
    }

    return this.http.post(`/api/querycase`, {
      caseNumber,
      caseVerificationCode
    });
  }

}
