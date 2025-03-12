import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  async canActivate(): Promise<boolean> {
    console.log('AuthGuard: Checking authentication...');

    // 🔹 **避免 SSR 嘗試執行 `restoreSession()`**
    if (typeof window === 'undefined') {
      console.log('AuthGuard: Running in SSR mode, skipping authentication check.');
      return true;
    }

    // **先嘗試恢復 session**
    // await this.authService.restoreSession();
    // console.log('AuthGuard: Session restored, checking authentication...');

    // **嘗試同步驗證登入**
    const isAuthenticated = await this.authService.isAuthenticated();
    if (isAuthenticated) {
      console.log('AuthGuard: User is authenticated ✅');
      return true;
    }

    console.log('AuthGuard: User is still NOT authenticated ❌, redirecting to login...');

    // // **如果未登入，檢查 LocalStorage 是否存有 user 資料**    
    // const userData = (typeof window !== 'undefined' && localStorage) ? localStorage.getItem('user') : null;
    // // const userData = localStorage.getItem('user');
    // if (userData) {
    //   await this.authService.restoreSession(); // 嘗試恢復 session
    //   return true;
    // }

    // **完全未登入，導向 login**
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 0);
    // this.router.navigate(['/login']);
    return false;
  }
}
