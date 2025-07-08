import { Component, OnInit } from '@angular/core';
import { Observable, Subscription, lastValueFrom, firstValueFrom } from 'rxjs';
import { SidebarService } from '../sidebar-page/sidebar-page.service';
import { NavigationEnd, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { HttpClient } from '@angular/common/http';
import { OrganService } from '../../providers/services/organ.service';
import { AccountService } from '../../providers/services/account.service';
import { editUserInfoComponent } from '../../components/edit_user_info/edit_user_info.component';
import { MatDialog } from '@angular/material/dialog';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { LoadingService } from '../../providers/services/loading.service';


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
    private http: HttpClient,
    private organService: OrganService,
    private accountService: AccountService,
    private matDialog: MatDialog,
    private sweetAlertService: SweetAlertService,
    private loadingService: LoadingService,
  ) { }

  ngOnInit(): void {
    // 檢查當前路由是否為 '/login'，如果是的話，執行登出
    const userObj = this.authService.get_usr_obj();
    if (userObj && Object.keys(userObj).length > 0 && this.router.url === '/login') {
      this.logout(true);  // 呼叫 logout 方法並傳遞 true，表示強制登出
      // return; // 退出 ngOnInit，避免繼續執行後面的邏輯
    }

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

  logout(kick: boolean) {
    this.authService.logout(kick);
    this.organService.clearOrganInfo();
    this.accountService.clearAccountInfo();

    this.sidebarService.closeSidebar();
    this.router.navigate(['/login']);

    setTimeout(() => {
      window.location.reload();
    }, 200);
  }

  async edit_user_info_dialog() {
    const dialogRef = this.matDialog.open(editUserInfoComponent, {
      hasBackdrop: true,
      backdropClass: 'popup_form_backdrop',
      panelClass: 'popup_form_dialog'
    });

    const dialogData: any = await lastValueFrom(dialogRef.afterClosed());
    const user = this.user_obj;

    if (dialogData) {
      dialogData.username = user.useraccount;
    } else {
      return false;
    }

    // 更新使用者資料
    this.authService.updatePersonalData(dialogData).subscribe({
      next: (res) => {
        this.sweetAlertService.showSuccess(res.message || '變更成功');
      },
      error: (err) => {
        // 這裡通常不會進來，除非 catchError 中選擇 throwError
        console.error('更新失敗：', err);
      }
    });

    return dialogData;
  }

  // 密碼驗證方法
  validatePassword(password: string): boolean {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*+])[A-Za-z\d!@#$%^&*+]{8,}$/;
    return passwordRegex.test(password);
  }

  // 網頁轉跳至儀錶板
  navigateToDashboard() {
    // this.router.navigate(['/dashboard']);
  }
}
