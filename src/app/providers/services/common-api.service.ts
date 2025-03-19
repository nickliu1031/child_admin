
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { CityArea } from '../../../models/city-area.model';
import { HospitalOrgan } from '../../../models/hospital-organ.model';
import { Account } from '../../pages/useraccount/useraccount.component';


@Injectable({
  providedIn: 'root',
})
export class CommonApiService {
  constructor(private http: HttpClient) { }

  // 獲取家長居住城市清單
  getCityArea(): Observable<any> {
    return this.http.get(`/admin/api/cityarea`);
  }

  get_account_list(data_import: any): Observable<any[]> {
    let params = new HttpParams()
      .set('unit_id', data_import.OrganSno);
    return this.http.get<Account[]>(`/admin/api/account/search`, { params });
  }

  get_account_list_by(data_import: any): Observable<any[]> {
    return this.http.get<Account[]>(`/admin/api/account/searchby`, { params: data_import });
  }

  get_hosp_list(data_import: any): Observable<any[]> {
    let params = new HttpParams()
      .set('cityCode', data_import.cityCode)
      .set('areaCode', data_import.areaCode)
      .set('roleCode', data_import.roleCode);
    return this.http.get<HospitalOrgan[]>(`/admin/api/hospitalorgan/host_list`, { params });
  }

  get_organ_list_by(data_import: any): Observable<any[]> {
    return this.http.post<HospitalOrgan[]>(`/admin/api/hospitalorgan/search_by`, data_import);
  }
  // get_organ_list_by(data_import: any): Observable<any[]> {
  //   return this.http.post<{ object: any[] }>(`/admin/api/hospitalorgan/search_by`, data_import).pipe(
  //     map((response) => response?.object || []), // 直接回傳陣列
  //     catchError((error) => {
  //       console.error('API 錯誤:', error);
  //       return of([]); // 確保回傳空陣列，而不是 { object: [] }
  //     })
  //   );
  // }
  

  get_hosp_doc(data_import: any): Observable<any[]> {
    let params = new HttpParams().set('hosp_code', data_import.hosp_code); // 設定查詢參數
    return this.http.get<any[]>(`/admin/api/hospitalorgan/host_doc`, { params });
  }
  
  get_code_id(data_import: any): Observable<any[]> {
    let params = new HttpParams().set('codeId', data_import.CODE_ID);
    return this.http.get<any[]>(`/admin/api/code-dtl/code_id`, { params });
  }

  getHospitalOrganByAreaCode(areaCode: string): Observable<HospitalOrgan[]> {
    const params = new HttpParams().set('areaCode', areaCode); // 設定查詢參數
    return this.http.get<HospitalOrgan[]>(`/admin/api/hospitalorgan/byareacode`, { params });
  }

  getQueryCase(caseNumber: string = '', caseVerificationCode: string = ''): Observable<any> {
    if (!caseNumber) {
      throw new Error('案件編號為必填項');
    }

    return this.http.post(`/admin/api/querycase`, {
      caseNumber,
      caseVerificationCode
    });
  }
}
