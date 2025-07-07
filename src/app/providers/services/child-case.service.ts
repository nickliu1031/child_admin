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

  // 新增 updateChildCase
  updateChildCase(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/childCase/updateChildCase`, data_import);
  }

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

  private handleHttpError(error: any): Observable<never> {
    if (error.status === 401) {
      this.commonService.timeout_alert();
    }
    return throwError(() => error);
  }

}
