import { Component, HostListener, OnInit, signal } from '@angular/core';
import { AuthService } from './pages/auth/auth.service';
import { AppInitializationService } from './providers/services/app-initialization';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MatDialog } from '@angular/material/dialog';
import { NgZone } from '@angular/core';

import { CommonApiService } from './providers/services/common-api.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  start = signal(false);
  isSidebarOpen = false; // 控制側邊欄展開/縮回的狀態
  idleTimeout: any;
  idleTime = 30 * 60 * 1000; // 閒置時間設定為 30 分鐘
  activityEvents = ['mousemove', 'keydown', 'click', 'touchstart'];
  http: any;
  dialog: any;
  fiveMinInterval: any;

  constructor(
    private authService: AuthService,
    private appInitializationService: AppInitializationService,
    private router: Router,
    private matDialog: MatDialog,
    private commonApiService: CommonApiService,
    private ngZone: NgZone
  ) {
  }

  async ngOnInit() {
    this.listenForLoginEvents()
    await this.authService.get_storage_usr();
    const user = this.authService.get_usr_obj();
    if (Object.keys(user).length) {
      this.getSsoUrl(user);
      // 啟動 5 分鐘定時器
      this.fiveMinInterval = setInterval(() => {
        const usr = this.authService.get_usr_obj();
        if (Object.keys(usr).length) {
          this.getSsoUrl(usr);
        }
      }, 60 * 1000)
    }

    this.appInitializationService.appInitialized();
    this.start.set(true);

    // 監聽路由變化，進入 login 頁面時停止閒置監聽
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event) => {
        const navEnd = event as NavigationEnd;
        const currentUrl = navEnd.urlAfterRedirects;
        if (currentUrl === '/login') {
          this.clearIdleWatcher();
        } else {
          this.startIdleWatcher();
        }
      });

    // 初始啟動閒置檢查（除非已經是 login 頁面）
    if (this.router.url !== '/login') {
      this.startIdleWatcher();
    }

  }

  // 當元件被銷毀時（例如離開頁面）清除監聽與計時器
  ngOnDestroy() {
    this.clearIdleWatcher();
  }

  listenForLoginEvents() {
    window.addEventListener('app:getSsoUrl', async (evt: any) => {
      const user = this.authService.get_usr_obj();
      if (Object.keys(user).length) {
        this.getSsoUrl(user);
      }
    });
  }

  getSsoUrl(user: any) {
    // 取得教育訓練連結
    const ssoParams = {
      firstName: user.useraccount,
      lastName: user.useraccount,
      username: user.useraccount,
      email: user.email,
    };
    // 請確認已注入 CommonApiService
    this.commonApiService.generateSsoUrl(ssoParams).subscribe({
      next: (res) => {
        this.commonApiService.ssoUrl = res.loginUrl;
      },
      error: (err) => {
        console.error('SSO URL 取得失敗:', err);
      }
    });
  }


  // 開始監聽使用者活動事件，並啟動閒置倒數計時
  startIdleWatcher() {
    if (typeof document === 'undefined') return; // SSR 環境不執行

    // 初次啟動倒數
    this.resetIdleTimer();

    // 註冊所有活動事件
    this.activityEvents.forEach(evt => {
      document.addEventListener(evt, this.resetIdleTimer.bind(this));
    });
  }

  // 清除所有活動事件監聽與計時器
  clearIdleWatcher() {
    if (typeof document === 'undefined') return;

    clearTimeout(this.idleTimeout);
    this.activityEvents.forEach(evt => {
      document.removeEventListener(evt, this.resetIdleTimer.bind(this));
    });
  }

  // 重設倒數計時器，每次使用者有動作時會觸發
  resetIdleTimer() {
    clearTimeout(this.idleTimeout);
    this.idleTimeout = setTimeout(() => {
      this.handleIdle();
    }, this.idleTime);
  }

  private isHandlingIdle = false;

  // 處理使用者閒置的情況
  async handleIdle() {
    if (this.router.url === '/login') return; // 避免在 login 頁面彈出

    this.matDialog.closeAll();

    await this.router.navigate(['/login']);

    // 等待變更偵測週期，讓 UI 跳轉完成
    this.ngZone.runOutsideAngular(() => {
      setTimeout(() => {
        this.ngZone.run(() => {
          alert('您已閒置太久，系統將自動登出');
          try {
            this.authService.logout(true); // 傳 kick: true
          } catch (error) {
            console.error('更新 KICK 失敗:', error);
          } finally {
            localStorage.removeItem('user'); // 清除登入資料
          }
        });
      }, 0); // 0ms 就夠讓畫面有機會更新
    });
  }

  // 切換側邊欄狀態的方法
  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }
}
