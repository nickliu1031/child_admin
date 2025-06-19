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
    const basePath = this.authService.extractBasePathFromUrl(fullPath);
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
      this.authService.clearSession(); // 清除後端 session
      this.router.navigate(['/login']).then(() => {
        window.location.reload();
      });
      return false;
    }
  }
}
