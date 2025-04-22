import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Observable, Subscription, lastValueFrom, firstValueFrom } from 'rxjs';

import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { HttpClient } from '@angular/common/http';
import { changePassWordComponent } from '../../components/change_pass_word/change_pass_wordcomponent';
import { editUserInfoComponent } from '../../components/edit_user_info/edit_user_info.component';
import { AnnouncementComponent } from '../announcement/announcement.component';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { News, NewsComponent } from '../news/news.component';
import { OrganService } from '../../providers/services/organ.service';
import { AccountService } from '../../providers/services/account.service';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { LoadingService } from '../../providers/services/loading.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  announcements = [
    // { content: '【系統維護時段】每天凌晨00:20~03:30進行系統維護業務，不便之處敬請見諒！', date: '2024/10/25' },
    // { content: '【系統停機通知】於113年12月25日（三）晚上18點至21點進行系統停機維護作業', date: '2024/12/20' },
    // { content: '【教育訓練】113年度05/02、05/07、05/28「系統教育訓練課程」歡迎踴躍報名！', date: '2024/04/25' },
  ];

  activeTab = 'tab2'; // 預設選中的tab

  captchaImageUrl: string = ''; // 用於顯示驗證碼圖片的 URL
  captchaToken: string = ''; // 從後端取得的驗證碼 token
  captchaInput: string = '';

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }


  hide = true;

  constructor(
    private matDialog: MatDialog,
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private http: HttpClient,
    private appInitializationService: AppInitializationService,
    private organService: OrganService,
    private sweetAlertService: SweetAlertService,
    private accountService: AccountService,
    private loadingService: LoadingService,
  ) {
  }

  ngOnInit(): void {
    // 清除 sessionStorage
    this.organService.clearOrganInfo();
    this.accountService.clearAccountInfo();

    // 清除後端 session
    this.http.get('/admin/api/auth/clear-session', { withCredentials: true }).subscribe({
      next: () => console.log('Session cleared'),
      error: err => console.error('Session clear failed:', err),
    });

    this.announcement()
    this.listenForLoginEvents()

    this.appInitializationService.onAppInitialized().subscribe(async () => {
      setTimeout(() => {
        this.loadCaptcha();
      }, 1000);
    });
  }

  listenForLoginEvents() {
    if (typeof window !== 'undefined') {
      window.addEventListener('login:send_mail_gcode', (evt: any) => {
        this.send_mail_gcode();
      });
    }
  }

  loginForm: any = this.formBuilder.group({
    username: ['', Validators.required],
    password: [''],
    captcha: [''],
  });

  // async onLogin(buttonType: string) {
  //   const form_values = this.loginForm.getRawValue();

  //   if (buttonType === 'forget') {
  //     const change_pass = await this.open_change_pass_dialog();
  //     if (!change_pass) return;

  //     // 重設密碼
  //     const reset_pass_success = await this.set_password(change_pass);

  //     if (reset_pass_success.success) {
  //       // alert('密碼更新成功，請重新登入');
  //       await this.sweetAlertService.showSuccess('密碼更新成功，請重新登入');
  //       window.location.reload();
  //     } else {
  //       // alert(reset_pass_success.message);
  //       await this.sweetAlertService.showError(reset_pass_success.message);
  //     }

  //     return; // 完成密碼修改流程後返回，不繼續登入
  //   }

  //   if (buttonType === 'login') {
  //     try {
  //       // 使用 authService 中的 check_status 方法檢查帳號狀態
  //       const response = await firstValueFrom(this.authService.check_status(form_values.username));

  //       // 設定 allowlogin 狀態
  //       const allowlogin = response.allowLogin;

  //       // 如果 allowlogin 為 false，顯示錯誤訊息並直接返回，不繼續登入流程
  //       if (!allowlogin) {
  //         // alert(response.message);
  //         await this.sweetAlertService.showError(response.message);
  //         this.loadCaptcha();
  //         return; // 立即結束函數執行
  //       }

  //       // 檢查是否第一次登入
  //       let first = await this.check_first();
  //       let expiration;
  //       if (first.success) {
  //         await this.sweetAlertService.showInfo(first.message);
  //       } else {
  //         // 密碼超過90天，須立即變更
  //         expiration = await this.check_password_expiration();
  //         if (expiration.success) {
  //           await this.sweetAlertService.showWarning(expiration.message);
  //         }
  //       }

  //       // 開啟修改密碼對話框（如果是第一次登入）
  //       if (first.success || expiration.success) {

  //         const change_pass = await this.open_change_pass_dialog();
  //         if (!change_pass) return;

  //         // 重設密碼
  //         const reset_pass_success = await this.set_password(change_pass);

  //         if (reset_pass_success.success) {
  //           // alert('密碼更新成功，請重新登入');
  //           await this.sweetAlertService.showSuccess('密碼更新成功，請重新登入');
  //           window.location.reload();
  //         } else {
  //           // alert(reset_pass_success.message);
  //           await this.sweetAlertService.showError(reset_pass_success.message);
  //         }

  //         return; // 完成密碼修改流程後返回，不繼續登入
  //       }

  //       // 驗證碼檢查和登入流程
  //       this.http.post('/admin/api/captcha/validate',
  //         { token: this.captchaToken, input: form_values.captcha },
  //         { withCredentials: true }
  //       ).subscribe({
  //         next: async (validationResponse: any) => {
  //           if (validationResponse.valid) {
  //             // 先抓使用者 IP
  //             const ip = await this.getUserIP();

  //             // 驗證碼正確，繼續登入
  //             this.authService.login(form_values.username, form_values.password, ip).subscribe({
  //               next: async (res: any) => {
  //                 await this.authService.set_usr_obj(res);
  //                 window.dispatchEvent(new CustomEvent('sidebar-page:updatemenu'));

  //                 // 登入頁面導向
  //                 if (res.ProcessUnit === '1') {
  //                   this.router.navigate(['/parentsapplyHB']); // 1:衛生局
  //                 } else if (res.ProcessUnit === '2') {
  //                   this.router.navigate(['/parentsapply']);   // 2:醫療院所
  //                 } else if (res.ProcessUnit === '0') {
  //                   this.router.navigate(['/parentsapplyAdmin']); // 0:系統管理員
  //                 }
  //               },
  //               complete: () => {
  //                 // 若 login() 返回 EMPTY，則會進入這裡
  //                 this.loadCaptcha();
  //               }
  //             });
  //           } else {
  //             this.sweetAlertService.showError('驗證碼錯誤，請重新輸入');
  //             this.loadCaptcha();
  //           }
  //         },
  //         error: (error) => {
  //           console.error('驗證碼驗證失敗:', error);
  //         },
  //       });

  //     } catch (error: any) { // 明確指定 error 為 any 型別
  //       console.error('登入檢查錯誤:', error);
  //       alert(error.message || '發生錯誤，請稍後再試');
  //       return;
  //     }
  //   }
  // }

  async onLogin(buttonType: string) {
    const form_values = this.loginForm.getRawValue();

    // 開啟 loading
    this.loadingService.OpenLoading();

    try {
      if (buttonType === 'forget') {
        const change_pass = await this.open_change_pass_dialog();
        if (!change_pass) return;

        // 重設密碼
        const reset_pass_success = await this.set_password(change_pass);

        if (reset_pass_success.success) {
          // alert('密碼更新成功，請重新登入');
          await this.sweetAlertService.showSuccess('密碼更新成功，請重新登入');
          window.location.reload();
        } else {
          // alert(reset_pass_success.message);
          await this.sweetAlertService.showError(reset_pass_success.message);
        }

        return; // 完成密碼修改流程後返回，不繼續登入
      }

      if (buttonType === 'login') {
        // 使用 authService 中的 check_status 方法檢查帳號狀態
        const response = await firstValueFrom(this.authService.check_status(form_values.username));

        // 設定 allowlogin 狀態
        const allowlogin = response.allowLogin;

        // 如果 allowlogin 為 false，顯示錯誤訊息並直接返回，不繼續登入流程
        if (!allowlogin) {
          // alert(response.message);
          await this.sweetAlertService.showError(response.message);
          this.loadCaptcha();
          return; // 立即結束函數執行
        }

        // 檢查是否第一次登入
        let first = await this.check_first();
        let expiration;
        if (first.success) {
          await this.sweetAlertService.showInfo(first.message);
        } else {
          // 密碼超過90天，須立即變更
          expiration = await this.check_password_expiration();
          if (expiration.success) {
            await this.sweetAlertService.showWarning(expiration.message);
          }
        }

        // 開啟修改密碼對話框（如果是第一次登入）
        if (first.success || expiration.success) {

          const change_pass = await this.open_change_pass_dialog();
          if (!change_pass) return;

          // 重設密碼
          const reset_pass_success = await this.set_password(change_pass);

          if (reset_pass_success.success) {
            // alert('密碼更新成功，請重新登入');
            await this.sweetAlertService.showSuccess('密碼更新成功，請重新登入');
            window.location.reload();
          } else {
            // alert(reset_pass_success.message);
            await this.sweetAlertService.showError(reset_pass_success.message);
          }

          return; // 完成密碼修改流程後返回，不繼續登入
        }

        // 驗證碼檢查和登入流程
        this.http.post('/admin/api/captcha/validate',
          { token: this.captchaToken, input: form_values.captcha },
          { withCredentials: true }
        ).subscribe({
          next: async (validationResponse: any) => {
            if (validationResponse.valid) {
              // 先抓使用者 IP
              const ip = await this.getUserIP();

              // 驗證碼正確，繼續登入
              this.authService.login(form_values.username, form_values.password, ip).subscribe({
                next: async (res: any) => {
                  await this.authService.set_usr_obj(res);
                  window.dispatchEvent(new CustomEvent('sidebar-page:updatemenu'));

                  // 登入頁面導向
                  if (res.ProcessUnit === '1') {
                    this.router.navigate(['/parentsapplyHB']); // 1:衛生局
                  } else if (res.ProcessUnit === '2') {
                    this.router.navigate(['/parentsapply']);   // 2:醫療院所
                  } else if (res.ProcessUnit === '0') {
                    this.router.navigate(['/parentsapplyAdmin']); // 0:系統管理員
                  }
                },
                complete: () => {
                  // 若 login() 返回 EMPTY，則會進入這裡
                  this.loadCaptcha();
                }
              });
            } else {
              this.sweetAlertService.showError('驗證碼錯誤，請重新輸入');
              this.loadCaptcha();
            }
          },
          error: (error) => {
            console.error('驗證碼驗證失敗:', error);
          },
        });
      }
    } catch (error: any) { // 明確指定 error 為 any 型別
      console.error('登入檢查錯誤:', error);
      alert(error.message || '發生錯誤，請稍後再試');
    } finally {
      // 無論成功或失敗，結束時關閉 loading
      this.loadingService.CloseLoading();
    }
  }

  async check_first(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.authService.first_check(this.loginForm.controls['username'].value).subscribe(
        (response: any) => {
          resolve(response);
        },
        (error) => {
          resolve(false);
        }
      );
    })
  }

  async check_password_expiration(): Promise<any> {
    return new Promise((resolve) => {
      this.authService.check_password_expiration(this.loginForm.controls['username'].value).subscribe(
        (response: any) => {
          resolve(response); // 直接回傳完整 response
        },
        (error) => {
          resolve({ success: false, message: '檢查密碼有效期限時發生錯誤。' });
        }
      );
    });
  }

  async check_status(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.authService.check_status(this.loginForm.controls['username'].value).subscribe(
        (response: any) => {
          resolve(response.isFirstLogin);
        },
        (error) => {
          resolve(false);
        }
      );
    })
  }

  async send_mail_gcode(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.authService.send_mail_gcode(this.loginForm.controls['username'].value).subscribe(
        (response: any) => {
        },
        (error) => {
          resolve(false);
        }
      );
    })
  }

  async set_password(change_pass_obj: any): Promise<any> {
    const username = this.loginForm.controls['username'].value;
    const verificationCode = change_pass_obj.gcode;
    const password = change_pass_obj.reset_password;

    return new Promise((resolve, reject) => {
      this.authService.set_password(username, verificationCode, password).subscribe(
        (response: any) => {
          resolve(response);
        },
        (error) => {
          resolve({ success: false, message: error.message });
        }
      );
    });
  }

  async open_change_pass_dialog() {
    const dialogRef = this.matDialog.open(changePassWordComponent, {
      hasBackdrop: true,
      backdropClass: 'open_change_pass_backdrop',
      panelClass: 'open_change_pass_dialog'
    });

    const dialogData: any = await lastValueFrom(dialogRef.afterClosed());

    if (!dialogData) return false;

    // 新增密碼複雜性驗證
    if (!this.validatePassword(dialogData.reset_password)) {
      alert('密碼必須至少包含 8 碼，且混合大小寫英文字母、數字及特殊符號');
      return false;
    }

    return dialogData;
  }

  // 密碼驗證方法
  validatePassword(password: string): boolean {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*+])[A-Za-z\d!@#$%^&*+]{8,}$/;
    return passwordRegex.test(password);
  }

  // 加載驗證碼圖片
  loadCaptcha() {
    this.http.get('/admin/api/captcha', { withCredentials: true }).subscribe({
      next: (response: any) => {
        this.captchaImageUrl = response.imageUrl;
        this.captchaToken = response.token;
      },
      error: (error) => {
        console.error('無法加載驗證碼:', error);
      },
    });
  }

  announcement() {
    this.http.get<{ CONTENT: string }>('/admin/api/news/find', { params: { newsId: '1' } })
      .subscribe({
        next: (response) => {
          if (response && response.CONTENT) {
            this.matDialog.open(AnnouncementComponent, {
              data: { content: response.CONTENT },
              disableClose: true
            });
          }
        },
        error: (error) => {
          console.error('取得公告失敗:', error);
        }
      });
  }

  async getUserIP(): Promise<string> {
    try {
      const res = await firstValueFrom(
        this.http.get<{ ip: string; }>('https://api.ipify.org?format=json')
      );
      return res.ip;
    } catch {
      return 'unknown';
    }
  }
}
