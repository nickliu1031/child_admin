import { Component, OnInit } from '@angular/core';
import { SidebarService } from '../sidebar-page/sidebar-page.service';
import { NavigationEnd, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { HttpClient } from '@angular/common/http';


@Component({
  selector: 'app-header-page',
  templateUrl: './header-page.component.html',
  styleUrl: './header-page.component.scss'
})
export class HeaderPageComponent implements OnInit {
  showToggleIcon: boolean = false;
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
    // 先從存儲中取得用戶資訊
    this.authService.get_storage_usr().then(() => {
      this.user_obj = this.authService.get_usr_obj();
    });
  
    // 監聽路由變化
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.showToggleIcon = this.router.url !== '/login';
        this.user_obj = this.authService.get_usr_obj();
      }
    });
  
    // 確保初始化時也檢查一次
    setTimeout(() => {
      this.showToggleIcon = this.router.url !== '/login';
    }, 0);
  }

  // ngOnInit(): void {
  //   this.router.events.subscribe(event => {
  //     if (event instanceof NavigationEnd) {
  //       this.showToggleIcon = this.router.url !== '/login';
  //       this.user_obj = this.authService.get_usr_obj();
  //     }
  //   });

  //   // 確保初始化時也檢查一次
  //   setTimeout(() => {
  //     this.showToggleIcon = this.router.url !== '/login';
  //   }, 0);
  // }


  logout() {
    this.authService.logout().subscribe(() => {
      this.sidebarService.closeSidebar();
      this.router.navigate(['/login']);


      setTimeout(() => {
        window.location.reload();
      }, 200);
    });
  }
}
