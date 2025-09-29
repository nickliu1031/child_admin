import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EMPTY, firstValueFrom, Observable, of, throwError, BehaviorSubject } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { Router } from '@angular/router';  // 引入 Router
import { StorageService } from '../auth/storage.service';
import { SweetAlertService } from '../../providers/services/sweetalert.service';

interface UpdateUserInfoDto {
  username: string;
  c_name: string;
  idno: string;
  email: string;
  cellphone: string;
  original_password: string;
  new_password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<any>(null); // BehaviorSubject 初始化為 null
  user_obj: any = {}

  constructor(
    private http: HttpClient,
    private storageService: StorageService,
    private sweetAlertService: SweetAlertService,
    private router: Router
  ) {
    // 嘗試從 localStorage 還原 user
    const savedUser = this.storageService.get('user');
    if (savedUser) {
      this.user_obj = savedUser;
      this.userSubject.next(this.user_obj);
    }
  }

  getUserObservable(): Observable<any> {
    return this.userSubject.asObservable(); // 提供給外部訂閱使用
  }

  getCaptcha(): Observable<{ imageUrl: string }> {
    return this.http.post<{ imageUrl: string }>(
      '/admin/api/captcha',
      {},
      { withCredentials: true }
    ).pipe(
      catchError(error => {
        console.error('無法加載驗證碼:', error);
        return throwError(() => new Error('載入驗證碼失敗'));
      })
    );
  }


  login(username: string, password: string, ip: string, captcha: string): Observable<any> {
    // Replace this with actual API call to your backend
    return this.http.post<any>('/admin/api/auth/login', { username, password, ip, captcha }).pipe(
      catchError(error => {
        if (error.status === 401) {
          // 取得來自後端的錯誤訊息
          const errorMessage = error.error.message;

          // 呼叫 sweetAlert 顯示複雜的錯誤訊息，並支持 HTML
          this.sweetAlertService.showWarning(errorMessage);
          // 返回空的 Observable，不會在 console 中顯示為錯誤
          return EMPTY;
        } else {
          alert(error.statusText);

          // 只有非 401 錯誤才拋出到 console
          return throwError(() => new Error('Login failed. Please try again.'));
        }
      })
    );
  }

  hca_login(sn: string, ip: string): Observable<any> {
    // Replace this with actual API call to your backend
    return this.http.post<any>('/admin/api/auth/hca_login', { sn, ip }).pipe(
      catchError(error => {
        if (error.status === 401) {
          // 取得來自後端的錯誤訊息
          const errorMessage = error.error.message;

          // 呼叫 sweetAlert 顯示複雜的錯誤訊息，並支持 HTML
          this.sweetAlertService.showWarning(errorMessage);
          // 返回空的 Observable，不會在 console 中顯示為錯誤
          return EMPTY;
        } else {
          alert(error.statusText);

          // 只有非 401 錯誤才拋出到 console
          return throwError(() => new Error('Login failed. Please try again.'));
        }
      })
    );
  }

  cdc_login(sn: string, ip: string): Observable<any> {
    // Replace this with actual API call to your backend
    return this.http.post<any>('/admin/api/auth/cdc_login', { sn, ip }).pipe(
      catchError(error => {
        if (error.status === 401) {
          // 取得來自後端的錯誤訊息
          const errorMessage = error.error.message;

          // 呼叫 sweetAlert 顯示複雜的錯誤訊息，並支持 HTML
          this.sweetAlertService.showWarning(errorMessage);
          // 返回空的 Observable，不會在 console 中顯示為錯誤
          return EMPTY;
        } else {
          alert(error.statusText);

          // 只有非 401 錯誤才拋出到 console
          return throwError(() => new Error('Login failed. Please try again.'));
        }
      })
    );
  }

  loginCheck(): Observable<{ allow: boolean }> {
    return this.http.post<{ allow: boolean }>('/admin/api/auth/loginCheck', {});
  }

  logout(kick: boolean): void {
    // 清除使用者資訊
    this.storageService.remove('user');

    // 發送登出請求
    this.http.post<any>('/admin/api/auth/logout', {
      kick: kick
    }).subscribe();  // 僅處理 HTTP 請求
  }

  // 清除 Session
  clearSession(): void {
    this.http.post('/admin/api/auth/clear-session', {}, { withCredentials: true }).subscribe({
      error: err => {
        console.error('Session clear failed:', err);
      }
    });
  }


  first_check(username: string): Observable<any> {
    return this.http.post<any>('/admin/api/account/check-first-login', { username }).pipe(
      catchError(error => {
        return throwError(() => new Error(error.statusText));
      })
    );
  }

  check_password_expiration(username: string): Observable<any> {
    return this.http.post<any>('/admin/api/account/check_password_expiration', { username }).pipe(
      catchError(error => {
        return throwError(() => new Error(error.statusText));
      })
    );
  }

  check_status(username: string): Observable<{ message: string; allowLogin: boolean }> {
    return this.http.post<{ message: string; allowLogin: boolean }>(
      '/admin/api/account/check-account-status',
      { username }
    ).pipe(
      catchError(error => {
        console.error('檢查帳號狀態失敗:', error);
        return throwError(() => new Error(error.error?.message || '發生錯誤'));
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

  updatePersonalData(data: any): Observable<any> {
    return this.http.post<any>('/admin/api/auth/updatePersonalData', data).pipe(
      catchError(error => {
        const errorMessage = error?.error?.message || '發生未知錯誤，請稍後再試。';

        if (error.status === 401) {
          this.sweetAlertService.showWarning(errorMessage).then(() => {
            if (errorMessage.includes('帳號已暫時鎖定')) {
              this.logout(true);
            }
          });

          return throwError(() => new Error(errorMessage));
        }

        this.sweetAlertService.showError(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  updateBindingData(data: any): Observable<any> {
    return this.http.post<any>('/admin/api/auth/updateBindingData', data).pipe(
      catchError(error => {
        const errorMessage = error?.error?.message || '發生未知錯誤，請稍後再試。';

        if (error.status === 401) {
          this.sweetAlertService.showWarning(errorMessage).then(() => {
            if (errorMessage.includes('帳號已暫時鎖定')) {
              this.logout(true);
            }
          });

          return throwError(() => new Error(errorMessage));
        }

        this.sweetAlertService.showError(errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  async isAuthenticated(): Promise<boolean> {
    const user = await this.storageService.get('user'); // 確保等待資料
    return !!user;
  }

  async restoreSession(): Promise<void> {

    // 🔹 **確保程式只在瀏覽器執行**
    if (typeof window === 'undefined') {
      return;
    }

    const userData = localStorage.getItem('user');
    if (userData) {
      await this.set_usr_obj(JSON.parse(userData));
    }
  }

  async get_storage_usr() {
    const usr = await this.storageService.get('user');
    this.user_obj = usr ?? {};
    this.checkAndSetProcessUnit();
  }

  async set_usr_obj(usr: any) {
    await this.storageService.set('user', usr);

    if (typeof window !== 'undefined' && localStorage) {
      localStorage.setItem('user', JSON.stringify(usr));
    }

    this.user_obj = usr;
    this.userSubject.next(usr); // 🔔 通知訂閱者有新使用者資料
  }

  // get_usr_obj() {
  //   console.log('=== get_usr_obj 調試信息 ===');
  //   console.log('調用 get_usr_obj');
  //   console.log('this.user_obj 當前值:', this.user_obj);
  //   console.log('this.user_obj 類型:', typeof this.user_obj);
  //   console.log('this.user_obj 是否為 Promise:', this.user_obj instanceof Promise);
  //   console.log('this.user_obj 構造函數:', this.user_obj?.constructor?.name);

  //   this.checkAndSetProcessUnit();

  //   console.log('checkAndSetProcessUnit 後的 this.user_obj:', this.user_obj);
  //   console.log('准备返回的值類型:', typeof this.user_obj);
  //   console.log('准备返回的值是否為 Promise:', this.user_obj instanceof Promise);

  //   const result = this.user_obj;
  //   console.log('實際返回值:', result);
  //   console.log('實際返回值類型:', typeof result);
  //   console.log('實際返回值是否為 Promise:', result instanceof Promise);
  //   console.log('=== get_usr_obj 調試結束 ===');

  //   return result;
  // }

  // private checkAndSetProcessUnit() {
  //   console.log('=== checkAndSetProcessUnit 調試信息 ===');
  //   console.log('檢查前 this.user_obj:', this.user_obj);
  //   console.log('this.user_obj?.ProcessUnit:', this.user_obj?.ProcessUnit);
  //   console.log('this.user_obj?.unit_id:', this.user_obj?.unit_id);

  //   if (!this.user_obj.ProcessUnit && this.user_obj.unit_id === 0) {
  //     this.user_obj.ProcessUnit = '0';
  //     console.log('設定 ProcessUnit 為 "0"');
  //   }

  //   console.log('檢查後 this.user_obj:', this.user_obj);
  //   console.log('=== checkAndSetProcessUnit 調試結束 ===');
  // }

  get_usr_obj() {
    this.checkAndSetProcessUnit();
    return this.user_obj;
  }

  private checkAndSetProcessUnit() {
    if (!this.user_obj.ProcessUnit && this.user_obj.unit_id === 0) {
      this.user_obj.ProcessUnit = '0';
    }
  }

  // 網頁權限驗證
  getAllowedRoles(data_import: any): Promise<boolean> {
    return firstValueFrom(
      this.http.post<{ allowLogin: boolean }>(
        '/admin/api/PageAccess/getAllowedRoles',
        data_import
      ).pipe(
        map(response => response?.allowLogin === true),
        catchError(error => {
          console.error('權限檢查失敗:', error);
          return of(false);
        })
      )
    );
  }

  extractBasePathFromUrl(url: string): string {
    const [rawPath, queryParams] = url.split('?');
    const queryString = queryParams ? `?${queryParams}` : '';
    const segments = rawPath.split('/').filter(Boolean);

    const hasModeInSegments = segments.some(seg => seg.includes('mode='));
    const hasModeInQuery = queryString.includes('mode=');

    if (hasModeInSegments || hasModeInQuery) {
      return rawPath + queryString;
    } else {
      return segments.length > 0 ? `/${segments[0]}` : '/';
    }
  }

  // extractBasePathFromUrl(url: string): string {
  //   const [rawPath, queryParams] = url.split('?');
  //   const queryString = queryParams ? `?${queryParams}` : '';
  //   const segments = rawPath.split('/').filter(Boolean);

  //   const hasModeInSegments = segments.some(seg => seg.includes('mode='));
  //   const hasModeInQuery = queryString.includes('mode=');

  //   // 條件1：包含 mode= → 保留完整網址
  //   if (hasModeInSegments || hasModeInQuery) {
  //     return rawPath + queryString;
  //   }

  //   // 條件2：明確排除特定 path（如 /parentsApplyContentAdmin/xxx）→ 只保留第一層
  //   if (segments[0] === 'parentsApplyContentAdmin') {
  //     return '/parentsApplyContentAdmin';
  //   }

  //   // 條件3：沒有 query 且至少兩層 → 回傳完整 path
  //   if (!queryParams && segments.length >= 2) {
  //     return rawPath;
  //   }

  //   // 預設：回傳第一段
  //   return segments.length > 0 ? `/${segments[0]}` : '/';
  // }
}
