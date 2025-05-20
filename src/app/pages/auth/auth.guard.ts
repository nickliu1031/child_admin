import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { OrganService } from '../../providers/services/organ.service';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
    private organService: OrganService
  ) { }

  async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    if (typeof window === 'undefined') return true;

    const isAuthenticated = await this.authService.isAuthenticated();
    if (!isAuthenticated) {
      setTimeout(() => this.router.navigate(['/login']), 0);
      return false;
    }

    // 處理URL，保留查詢參數
    const fullPath = state.url;

    // 分割查詢參數和路徑
    const [rawPath, queryParams] = fullPath.split('?');
    const queryString = queryParams ? `?${queryParams}` : '';

    const segments = rawPath.split('/').filter(Boolean);

    // 檢查是否為特殊模式（如 /parentsApplyContentAdmin/250509P1144002）
    let basePath = '';
    if (segments.length >= 2 && segments[0] === 'parentsApplyContentAdmin' && segments[1].match(/^\d+P\d+$/)) {
      // 特殊情況：僅保留第一段路徑，但加回查詢參數
      basePath = '/' + segments[0] + queryString;
    } else {
      // 一般情況：保留前兩段路徑，並加回查詢參數
      basePath = '/' + segments.slice(0, Math.min(2, segments.length)).join('/') + queryString;
    }

    const currentUserRole = await this.authService.get_usr_obj();

    const data_import = {
      basePath: basePath,
      role_type: currentUserRole.role_type
    };

    const allowed = await this.authService.getAllowedRoles(data_import);

    if (allowed) {
      return true;
    } else {
      alert('您沒有權限訪問此頁面');
      this.router.navigate(['/login']);
      return false;
    }
  }

  // async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
  //   if (typeof window === 'undefined') return true;

  //   const isAuthenticated = await this.authService.isAuthenticated();
  //   if (!isAuthenticated) {
  //     setTimeout(() => this.router.navigate(['/login']), 0);
  //     return false;
  //   }

  //   // 取前兩層路徑（不包含 query string），同時處理特殊情況
  //   const fullPath = state.url;
  //   const rawPath = fullPath.split('?')[0];
  //   const segments = rawPath.split('/').filter(Boolean);

  //   // 檢查是否為特殊模式（如 /parentsApplyContentAdmin/250509P1144002）
  //   let basePath = '';
  //   if (segments.length >= 2 && segments[0] === 'parentsApplyContentAdmin' && segments[1].match(/^\d+P\d+$/)) {
  //     // 特殊情況：僅保留第一段路徑
  //     basePath = '/' + segments[0];
  //   } else {
  //     // 一般情況：保留前兩段路徑
  //     basePath = '/' + segments.slice(0, Math.min(2, segments.length)).join('/');
  //   }

  //   const currentUserRole = await this.authService.get_usr_obj();

  //   const data_import = {
  //     basePath: basePath,
  //     role_type: currentUserRole.role_type
  //   };

  //   const allowed = await this.authService.getAllowedRoles(data_import);

  //   if (allowed) {
  //     return true;
  //   } else {
  //     alert('您沒有權限訪問此頁面');
  //     this.router.navigate(['/login']);
  //     return false;
  //   }
  // }




  // async canActivate(): Promise<boolean> {

  //   // 🔹 **避免 SSR 嘗試執行 `restoreSession()`**
  //   if (typeof window === 'undefined') {
  //     return true;
  //   }

  //   // **嘗試同步驗證登入**
  //   const isAuthenticated = await this.authService.isAuthenticated();
  //   if (isAuthenticated) {
  //     return true;
  //   }

  //   // **完全未登入，導向 login**
  //   setTimeout(() => {
  //     this.router.navigate(['/login']);
  //   }, 0);
  //   return false;
  // }
}
