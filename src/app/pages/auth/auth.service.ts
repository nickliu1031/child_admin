import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { StorageService } from '../auth/storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  // 'useraccount': 'M031800',
  // 'username': 'M031800',
  // 'priorityHospcode': '379140000I',
  // 'priorityHospcode': '379140000I',
  // 'TransferHospsName': '博仁綜合醫院',
  // 'TransferHospsName': '博仁綜合醫院',
  // 'priorityCitycode': '01',
  // 'priorityAreacode': '0101',
  // 'TransferHospsDT': '2024-09-29T06:11:38.925Z',
  // 'ProcessUnit': '1',   // 1:衛生局 /2: 醫療院所

  user_obj: any = {}

  constructor(
    private http: HttpClient,
    private storageService: StorageService,
  ) { }


  first_check(username: string): Observable<any> {
    return this.http.post<any>('/admin/api/account/check-first-login', { username }).pipe(
      catchError(error => {
        return throwError(() => new Error(error.statusText));
      })
    );
  }

  send_mail_gcode(username: string): Observable<any> {
    return this.http.post<any>('/admin/api/account/send-password-VerificationCode', { username }).pipe(
      catchError(error => {
        return throwError(() => new Error(error.statusText));
      })
    );
  }
  
  set_password(username: string, verificationCode: string, password: string): Observable<any> {
    return this.http.post<any>('/admin/api/account/set-password', { username, verificationCode, password }).pipe(
      catchError(error => {
        return throwError(() => new Error(error.statusText));
      })
    );
  }

  login(username: string, password: string): Observable<any> {
    // Replace this with actual API call to your backend
    return this.http.post<any>('/admin/api/auth/login', { username, password }).pipe(
      catchError(error => {
        // 在這裡處理錯誤，例如顯示錯誤訊息或記錄錯誤
        // console.error('Login error:', error);
        if (error.status === 401) {
          alert('帳號或密碼錯誤');
        } else {
          alert(error.statusText);
        }

        // 你可以根據需求拋出錯誤或返回自定義的錯誤訊息
        return throwError(() => new Error('Login failed. Please try again.'));
      })
    );
  }

  logout(): Observable<any> {
    // Replace this with actual API call to your backend
    this.storageService.remove('user');
    return this.http.post<any>('/admin/api/auth/logout', {});
  }

  // getPrograms(): Observable<any> {
  //   // Fetch available programs for logged-in user
  //   if (!this.currentUser) {
  //     return of([]); // Return empty if no user logged in
  //   }
  //   return this.http.get<any>(`/admin/api/auth/programs/${this.currentUser.accountId}`);
  // }

  // isAuthenticated(): boolean {
  //   return !!this.currentUser; // Check if user is logged in
  // }

  async get_storage_usr() {
    const usr = await this.storageService.get('user');
    this.user_obj = usr ?? {};
  }

  async set_usr_obj(usr: any) {
    await this.storageService.set('user', usr);
    this.user_obj = usr;
  }

  get_usr_obj() {
    return this.user_obj;
  }
}
