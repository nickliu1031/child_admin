import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import { CommonService } from '../../providers/services/common.service';


@Injectable({
  providedIn: 'root',
})
export class ChildCaseService {
  constructor(
    private http: HttpClient,
    private commonService: CommonService,
  ) { }
  private childcaseStorageKey = 'ChildCaseInfo';

  //#region 幼兒個案
  // 查詢 checkCaseReceived
  searchCaseData(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/kids-case-base/searchCaseData`, data_import);
  }

  // 檢查 checkCaseReceived
  checkCaseReceived(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/kids-case-base/checkCaseReceived`, data_import);
  }

  // 新增 updateChildCase
  updateCaseInfo(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/kids-case-base/updateCaseInfo`, data_import);
  }
  //#endregion

  //#region 訪視表
  // 查詢 getVisitList
  getVisitForm(data_import: any): Observable<any[]> {
    const data = this.http.post<any[]>(`/admin/api/kids-case-base/getVisitForm`, data_import);
    return data
  }

  getVisitList(data_import: any): Observable<any[]> {
    const data = this.http.post<any[]>(`/admin/api/kids-case-base/getVisitList`, data_import);
    return data
  }

  // 更新 getVisitList
  updateVisitForm(data_import: any): Observable<any[]> {
    const data = this.http.post<any[]>(`/admin/api/kids-case-base/updateVisitForm`, data_import);
    return data
  }

  deleteVisitForm(CaseID: string, VisitID: string): Observable<boolean> {
    return this.http.post<boolean>(`/admin/api/kids-case-base/deleteVisitForm`, {
      CaseID,
      VisitID
    });
  }

  //#endregion

  //#region sessionStorage 存字串
  setChildCaseInfo(data: any): void {
    sessionStorage.setItem(this.childcaseStorageKey, JSON.stringify(data));
  }

  getChildCaseInfo(): any | null {
    const raw = sessionStorage.getItem(this.childcaseStorageKey);
    return raw ? JSON.parse(raw) : null;
  }

  clearChildCaseInfo(): void {
    sessionStorage.removeItem(this.childcaseStorageKey);
  }
  //#endregion

  //#region sessionStorage 存陣列
  setChildCaseArray(data: any[]): void {
    sessionStorage.setItem(this.childcaseStorageKey, JSON.stringify(data));
  }

  getChildCaseArray(): any[] {
    const data = sessionStorage.getItem(this.childcaseStorageKey);
    return data ? JSON.parse(data) : [];
  }

  clearChildCaseArray(): void {
    sessionStorage.removeItem(this.childcaseStorageKey);
  }
  //#endregion

  private handleHttpError(error: any): Observable<never> {
    if (error.status === 401) {
      this.commonService.timeout_alert();
    }
    return throwError(() => error);
  }

}
