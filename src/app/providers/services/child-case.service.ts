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
  searchCaseData(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/kids-case-base/searchCaseData`, data_import);
  }

  getCaseInfo(CaseID: string): Observable<any[]> {
    return this.http.post<any>(`/admin/api/kids-case-base/getCaseInfo`, { CaseID });
  }

  checkCaseReceived(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/kids-case-base/checkCaseReceived`, data_import);
  }

  updateCaseInfo(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/kids-case-base/updateCaseInfo`, data_import);
  }

  updateChildInfo(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/kids-case-base/updateChildInfo`, data_import);
  }

  deleteCaseData(data_import: any): Observable<boolean> {
    return this.http.post<boolean>(`/admin/api/kids-case-base/deleteCaseData`, data_import);
  }

  getDocjobList(birthDay: string): Observable<any[]> {
    return this.http.post<any[]>(`/admin/api/kids-case-base/getDocjobList`, { birthDay });
  }

  getCaseClosedInfo(birthDay: string): Observable<any[]> {
    return this.http.post<any[]>(`/admin/api/kids-case-base/getCaseClosedInfo`, { birthDay });
  }

  uploadCaseWithFile(formData: FormData): Observable<any> {
    return this.http.post(`/admin/api/kids-case-base/uploadCaseWithFile`, formData);
  }

  //#endregion

  //#region 訪視表
  getVisitQuestion(data_import: any): Observable<any> {
    const data = this.http.post<any>(`/admin/api/kids-case-base/getVisitQuestion`, data_import);
    return data
  }

  getVisitForm(data_import: any): Observable<any[]> {
    const data = this.http.post<any[]>(`/admin/api/kids-case-base/getVisitForm`, data_import);
    return data
  }

  getVisitList(data_import: any): Observable<any[]> {
    const data = this.http.post<any[]>(`/admin/api/kids-case-base/getVisitList`, data_import);
    return data
  }

  getVisitAnswer(data_import: any): Observable<any[]> {
    const data = this.http.post<any[]>(`/admin/api/kids-case-base/getVisitAnswer`, data_import);
    return data
  }

  updateVisitForm(data_import: any): Observable<any> {
    const data = this.http.post<any>(`/admin/api/kids-case-base/updateVisitForm`, data_import);
    return data
  }

  deleteVisitForm(data_import: any): Observable<boolean> {
    return this.http.post<boolean>(`/admin/api/kids-case-base/deleteVisitForm`, data_import);
  }
  //#endregion

  //#region 個案通報轉介單
  getReferralForm(data_import: any): Observable<any[]> {
    const data = this.http.post<any[]>(`/admin/api/kids-case-base/getReferralForm`, data_import);
    return data
  }

  updatereferralForm(data_import: any): Observable<any[]> {
    const data = this.http.post<any>(`/admin/api/kids-case-base/updatereferralForm`, data_import);
    return data
  }

  getReferralList(data_import: any): Observable<any[]> {
    const data = this.http.post<any[]>(`/admin/api/kids-case-base/getReferralList`, data_import);
    return data
  }

  deleteReferralForm(data_import: any): Observable<boolean> {
    return this.http.post<boolean>(`/admin/api/kids-case-base/deleteReferralForm`, data_import);
  }

  // deleteReferralForm(CaseID: string, ReferralID: string): Observable<boolean> {
  //   return this.http.post<boolean>(`/admin/api/kids-case-base/deleteReferralForm`, {
  //     CaseID,
  //     ReferralID
  //   });
  // }

  //#endregion

  //#region 個案管理紀錄表
  getMgmtList(data_import: any): Observable<any[]> {
    const data = this.http.post<any[]>(`/admin/api/kids-case-base/getMgmtList`, data_import);
    return data
  }

  updateMgmtForm(data_import: any): Observable<any[]> {
    const data = this.http.post<any>(`/admin/api/kids-case-base/updateMgmtForm`, data_import);
    return data
  }

  deleteMgmtForm(data_import: any): Observable<boolean> {
    return this.http.post<boolean>(`/admin/api/kids-case-base/deleteMgmtForm`, data_import);
  }
  //#endregion

  //#region 預防保健檢查紀錄表
  getHealthList(data_import: any): Observable<any[]> {
    const data = this.http.post<any[]>(`/admin/api/kids-case-base/getHealthList`, data_import);
    return data
  }

  getHealthQuestion(data_import: any): Observable<any> {
    const data = this.http.post<any>(`/admin/api/kids-case-base/getHealthQuestion`, data_import);
    return data
  }

  getHealthAnswer(data_import: any): Observable<any> {
    const data = this.http.post<any>(`/admin/api/kids-case-base/getHealthAnswer`, data_import);
    return data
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
  setChildCaseArray(data: any[], key: string): void {
    sessionStorage.setItem(key, JSON.stringify(data));
  }

  getChildCaseArray(key: string): any[] {
    const data = sessionStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  clearChildCaseArray(key: string): void {
    sessionStorage.removeItem(key);
  }
  //#endregion

}
