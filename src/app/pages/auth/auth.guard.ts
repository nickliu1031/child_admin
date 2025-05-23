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

    const fullPath = state.url;
    const [rawPath, queryParams] = fullPath.split('?');
    const queryString = queryParams ? `?${queryParams}` : '';
    const segments = rawPath.split('/').filter(Boolean);

    let basePath = '';

    // 判斷 segments 或 query string 是否包含 "mode="
    const hasModeInSegments = segments.some(seg => seg.includes('mode='));
    const hasModeInQuery = queryString.includes('mode=');

    if (hasModeInSegments || hasModeInQuery) {
      // 如果任何一段有 mode=，就保留整個 path + query string
      basePath = rawPath + queryString;
    } else {
      // 否則只保留第一段
      basePath = segments.length > 0 ? `/${segments[0]}` : '/';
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
}
