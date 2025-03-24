import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { OrganService } from '../../providers/services/organ.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService, 
    private router: Router,
    private organService: OrganService
  ) {}

  async canActivate(): Promise<boolean> {

    // 🔹 **避免 SSR 嘗試執行 `restoreSession()`**
    if (typeof window === 'undefined') {
      return true;
    }

    // **嘗試同步驗證登入**
    const isAuthenticated = await this.authService.isAuthenticated();
    if (isAuthenticated) {
      return true;
    }

    // **完全未登入，導向 login**
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 0);
    return false;
  }
}
