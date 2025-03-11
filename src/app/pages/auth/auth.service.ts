import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { StorageService } from '../auth/storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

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

  async isAuthenticated(): Promise<boolean> {
    const user = await this.storageService.get('user'); // 確保等待資料
    return !!user;
  }

  async restoreSession(): Promise<void> {
    console.log('restoreSession: Fetching user from storage...');
  
    // 🔹 **確保程式只在瀏覽器執行**
    if (typeof window === 'undefined') {
      console.log('restoreSession: Running in SSR mode, skipping localStorage access.');
      return;
    }
  
    const userData = localStorage.getItem('user');
    if (userData) {
      console.log('restoreSession: User found ✅', JSON.parse(userData));
      await this.set_usr_obj(JSON.parse(userData));
    } else {
      console.log('restoreSession: No user found ❌');
    }
  }
  

  // async restoreSession(): Promise<void> {
  //   const user = await this.storageService.get('user'); // 確保獲取資料
  //   if (user) {
  //     await this.set_usr_obj(user); // 確保 `this.user_obj` 正確設定
  //   }
  // }

  async get_storage_usr() {
    const usr = await this.storageService.get('user');
    this.user_obj = usr ?? {};
    this.checkAndSetProcessUnit();
  }

  // async set_usr_obj(usr: any) {
  //   await this.storageService.set('user', usr);
  //   localStorage.setItem('user', JSON.stringify(usr));
  //   this.user_obj = usr;
  //   this.checkAndSetProcessUnit();
  // }

  // async set_usr_obj(usr: any) {
  //   await this.storageService.set('user', usr);
  //   localStorage.setItem('user', JSON.stringify(usr)); // 使用 localStorage 儲存
  //   this.user_obj = usr;
  // }

  async set_usr_obj(usr: any) {
    await this.storageService.set('user', usr);
    
    if (typeof window !== 'undefined' && localStorage) {
      localStorage.setItem('user', JSON.stringify(usr));
    }
  
    this.user_obj = usr;
  }
  

  get_usr_obj() {
    this.checkAndSetProcessUnit();
    return this.user_obj;
  }

  private checkAndSetProcessUnit() {
    if (!this.user_obj.ProcessUnit && this.user_obj.unit_id === 0) {
      this.user_obj.ProcessUnit = '0';
    }
  }
  
}
