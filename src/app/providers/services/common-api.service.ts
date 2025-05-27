import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import { CityArea } from '../../../models/city-area.model';
import { HospitalOrgan } from '../../../models/hospital-organ.model';
import { Account } from '../../pages/useraccount/useraccount.component';
import { CommonService } from '../../providers/services/common.service';
import { CaseManagerBinding } from '../../../models/case-manager-binding.model';


@Injectable({
  providedIn: 'root',
})
export class CommonApiService {
  constructor(
    private http: HttpClient,
    private commonService: CommonService,
  ) { }

  // 獲取家長居住城市清單
  getCityArea(): Observable<any> {
    return this.http.get(`/admin/api/cityarea`);
  }

  get_account_by_accountid(account_id: string): Observable<any> {
    const params = new HttpParams().set('accountId', account_id);
    return this.http.get(`/admin/api/account/find`, { params });
  }

  get_account_list(data_import: any): Observable<any[]> {
    let params = new HttpParams();

    // 動態加入 data_import 內的所有 key-value
    Object.entries(data_import).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        params = params.set(key, value.toString());
      }
    });

    return this.http.get<Account[]>(`/admin/api/account/search`, { params });
  }

  get_account_list_by(data_import: any): Observable<any[]> {
    return this.http.get<Account[]>(`/admin/api/account/searchby`, { params: data_import });
  }

  get_account_mgmt_Search(data_import: any): Observable<any[]> {
    return this.http.post<Account[]>(`/admin/api/account/accountMgmtSearch`, data_import);
  }

  get_account_mgmt_Organ_list(data_import: any): Observable<any[]> {
    return this.http.get<Account[]>(`/admin/api/account/accountMgmtOrganList`, { params: data_import });
  }

  // 綁定管理平台(醫療院所登入)取得Binding資料
  get_binding_mgmt_Search_Hospital(data_import: any): Observable<any[]> {
    return this.http.post<Account[]>(`/admin/api/CaseManagerBinding/bindingMgmtSearchForHospital`, data_import);
  }

  // 綁定管理平台(醫師登入)取得Binding資料
  get_binding_mgmt_Search_Doctor(data_import: any): Observable<any[]> {
    return this.http.post<CaseManagerBinding[]>(`/admin/api/CaseManagerBinding/bindingMgmtSearchForDoctor`, data_import);
  }

  // 綁定管理平台(個管員登入)取得Binding資料
  get_binding_mgmt_Search_CaseManager(data_import: any): Observable<any[]> {
    return this.http.post<CaseManagerBinding[]>(`/admin/api/CaseManagerBinding/bindingMgmtSearchForCaseManager`, data_import);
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

  // 新增 saveAccount 方法
  addAccount(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/account/addAccount`, data_import);
  }

  // 新增 updateAccount方法
  updateAccount(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/account/updateAccount`, data_import);
  }

  // 變更 Account 狀態
  changeStatus(searchParams: any): Observable<any> {
    return this.http.post(`/admin/api/account/changeStatus`, searchParams).pipe(
      catchError((error) => this.handleHttpError(error))
    );
  }

  // 變更 Binding 狀態
  changeBindingStatus(searchParams: any): Observable<any> {
    return this.http.post(`/admin/api/CaseManagerBinding/changeBindingStatus`, searchParams).pipe(
      catchError((error) => this.handleHttpError(error))
    );
  }

  // 新增 Binding 方法
  creatBinding(data_import: any): Observable<any> {
    return this.http.post(`/admin/api/CaseManagerBinding/createBinding`, data_import).pipe(
      catchError((error) => this.handleHttpError(error))
    );
  }

  // 查詢個管員資料
  getCaseManagerData(Account: string): Observable<any[]> {
    const params = new HttpParams().set('Account', Account);
    return this.http.get<any[]>(`/admin/api/CaseManagerBinding/findCaseManager`, { params });
  }

  // 查詢醫師資料
  getDoctorData(account: string): Observable<any[]> {
    const params = new HttpParams().set('account', account);
    return this.http.get<any[]>(`/admin/api/hospitalorgan/getDoctorByAccount`, { params });
  }

  // 新增醫師資料
  addDoctorData(data_import: any): Observable<any> {
    return this.http.post<any>(`/admin/api/account/addDoctorData`, data_import);
  }

  private handleHttpError(error: any): Observable<never> {
    if (error.status === 401) {
      this.commonService.timeout_alert();
    }
    return throwError(() => error);
  }
}
