import { Component, OnInit } from '@angular/core';
import { SidebarService } from '../sidebar-page/sidebar-page.service';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { HttpClient } from '@angular/common/http';


@Component({
  selector: 'app-header-page',
  templateUrl: './header-page.component.html',
  styleUrl: './header-page.component.scss'
})
export class HeaderPageComponent implements OnInit {
  showToggleIcon: boolean = true;
  user_obj: any = {
    username: ''
  };

  captchaImageUrl: string = ''; // 用於顯示驗證碼圖片的 URL
  captchaToken: string = ''; // 從後端取得的驗證碼 token
  captchaInput: string = '';
  
  constructor(
    private appInitializationService: AppInitializationService,
    private sidebarService: SidebarService,
    private router: Router,
    private authService: AuthService,
    private http: HttpClient
  ) { }

  // toggleSidebar() {
  //   this.sidebarService.toggleSidebar();
  // }

  ngOnInit(): void {
    this.router.events.subscribe(() => {
      // Check if the current route is 'login'
      this.showToggleIcon = this.router.url !== '/login';
      this.user_obj = this.authService.get_usr_obj();
    });

    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.user_obj = this.authService.get_usr_obj();
    });
  }

  logout() {
    this.authService.logout().subscribe(() => {
      this.sidebarService.closeSidebar();
      this.router.navigate(['/login']);


      setTimeout(() => {
        window.location.reload();
      }, 200);
    });
  }
  // 加載驗證碼圖片
  // loadCaptcha() {
  //   this.http.get('/admin/api/captcha', { withCredentials: true }).subscribe({
  //     next: (response: any) => {
  //       this.captchaImageUrl = response.imageUrl;
  //       this.captchaToken = response.token;
  //     },
  //     error: (error) => {
  //       console.error('無法加載驗證碼:', error);
  //     },
  //   });
  // }
}
