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
import { HcaService } from '../../providers/services/hca.service';
import { MoicaService } from '../../providers/services/moica.service';
import { CommonService } from '../../providers/services/common.service';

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
    private hcaService: HcaService,
    private moicaService: MoicaService,
    private commonService: CommonService,
  ) {
  }

  ngOnInit(): void {
    // 清空欄位
    this.loginForm.get('username')?.setValue('');
    this.loginForm.get('password')?.setValue('');
    this.loginForm.get('captcha')?.setValue('');

    // 清除 sessionStorage
    this.organService.clearOrganInfo();
    this.accountService.clearAccountInfo();
    this.accountService.clearBdDoctor();

    // 清除後端 session
    this.authService.clearSession();

    // 載入公告
    this.announcement()

    // 登入事件監聽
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

  async onLogin(buttonType: string) {
    const form_values = this.loginForm.getRawValue();

    // 開啟 loading
    this.loadingService.OpenLoading();

    try {
      // --- 1. 系統維護檢查 ---
      const loginAllow = await firstValueFrom(this.authService.loginCheck());
      if (!loginAllow.allow) {
        await this.sweetAlertService.showError('系統維護中，暫時無法登入');
        return;
      }

      // --- 2. 忘記密碼流程 ---
      if (buttonType === 'forget') {
        const change_pass = await this.open_change_pass_dialog();
        if (!change_pass) return;

        // 重設密碼
        const reset_pass_success = await this.set_password(change_pass);

        if (reset_pass_success.success) {
          await this.sweetAlertService.showSuccess('密碼更新成功，請重新登入');
          window.location.reload();
        } else {
          await this.sweetAlertService.showError(reset_pass_success.message);
        }

        return; // 完成密碼修改流程後返回，不繼續登入
      }

      // --- 3. 登入流程 ---
      if (buttonType === 'login') {
        // 1. 檢查帳號是否允許登入
        const response = await firstValueFrom(this.authService.check_status(form_values.username));
        const allowlogin = response.allowLogin;

        if (!allowlogin) {
          await this.sweetAlertService.showError(response.message);
          this.loginForm.get('captcha')?.setValue('');
          this.loadCaptcha();
          return;
        }

        // 2. 檢查是否第一次登入或密碼已過期
        let first = await this.check_first();
        let expiration;
        if (first.success) {
          await this.sweetAlertService.showInfo(first.message);
        } else {
          expiration = await this.check_password_expiration();
          if (expiration.success) {
            await this.sweetAlertService.showWarning(expiration.message);
          }
        }

        // 3. 強制修改密碼（如果需要）
        if (first.success || expiration.success) {
          const change_pass = await this.open_change_pass_dialog();
          if (!change_pass) return;

          const reset_pass_success = await this.set_password(change_pass);

          if (reset_pass_success.success) {
            await this.sweetAlertService.showSuccess('密碼更新成功，請重新登入');
            window.location.reload();
          } else {
            await this.sweetAlertService.showError(reset_pass_success.message);
          }

          return;
        }

        // 4. 一次性驗證 captcha + login
        const ip = await this.getUserIP();

        this.authService.login(
          form_values.username,
          form_values.password,
          ip,
          form_values.captcha
        ).subscribe({
          next: async (res: any) => {
            await this.authService.set_usr_obj(res);
            window.dispatchEvent(new CustomEvent('sidebar-page:updatemenu'));

            // 導頁邏輯
            if (res.role_type) {
              const allowAccounts = this.commonService.isRoleAllow();
              if (allowAccounts.includes(res.useraccount)) {
                if (['1', '2'].includes(res.role_type)) {
                  this.router.navigate(['/dashboard-Bureau']);
                } else if (['3', '4'].includes(res.role_type)) {
                  this.router.navigate(['/dashboard-Bureau']);
                } else if (['5', '6', '7'].includes(res.role_type)) {
                  this.router.navigate(['/dashboard']);
                }
              } else {
                if (['1', '2'].includes(res.role_type)) {
                  this.router.navigate(['/parentsapplyAdmin']);
                } else if (['3', '4'].includes(res.role_type)) {
                  this.router.navigate(['/parentsapplyHB']);
                } else if (['5', '6', '7'].includes(res.role_type)) {
                  this.router.navigate(['/parentsapply']);
                }
              }
            } else {
              if (res.ProcessUnit === '0') {
                this.router.navigate(['/parentsapplyAdmin']);
              } else if (res.ProcessUnit === '1') {
                this.router.navigate(['/parentsapplyHB']);
              } else if (res.ProcessUnit === '2') {
                this.router.navigate(['/parentsapply']);
              }
            }
          },
          error: async (error) => {
            // 錯誤處理（captcha 或帳密錯誤）
            // this.loginForm.get('captcha')?.setValue('');
            this.loadCaptcha();
            console.error('登入錯誤:', error);
          },
          complete: () => {
            // 若 login() 返回 EMPTY，也會觸發這裡
            this.loadCaptcha();
          }
        });
      }
    } catch (error: any) {
      console.error('登入流程錯誤:', error);
      alert(error.message || '發生錯誤，請稍後再試');
    } finally {
      this.loadingService.CloseLoading();

      // 清空欄位
      this.loginForm.get('password')?.setValue('');
      this.loginForm.get('captcha')?.setValue('');
    }
  }

  // 強制小寫英文轉大寫
  onApplySheetNoStartInput(event: Event) {
    const input = event.target as HTMLInputElement; // 取得觸發事件的輸入框元素
    const value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); // 處理輸入值
    this.loginForm.get('captcha')?.setValue(value, { emitEvent: false });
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
      backdropClass: 'popup_form_backdrop',
      panelClass: 'popup_form_dialog'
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
    this.authService.getCaptcha().subscribe({
      next: (response) => {
        this.captchaImageUrl = response.imageUrl;
      },
      error: (error) => {
        console.error('無法加載驗證碼:', error);
      }
    });
  }

  announcement() {
    this.http.post<{ CONTENT: string }>('/admin/api/news/find', { newsId: 1 })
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

  //#region 自然人憑證登入
  cdcForm: any = this.formBuilder.group({
    pin: ['', Validators.required],
  });

  async cdc_login() {
    const form_values = this.cdcForm.getRawValue();
    const pin = form_values.pin ?? '';

    if (!pin) return;

    //取得卡片資訊
    // const card_info = await this.moicaService.getUserCert();
    // if (card_info.success === 'N') {
    //   this.sweetAlertService.showAlert('error', '失敗', card_info.message);
    //   return;
    // }

    // 驗證 pin 碼（數位簽章）
    const sign_result = await this.moicaService.MakeSignature(pin);
    if (sign_result.success === 'N') {
      this.sweetAlertService.showAlert('error', 'PIN 驗證失敗', sign_result.message);
      return;
    }

    // 登入
    const ip = await this.getUserIP();
    const certSerialNumber = sign_result.object.certb64 ?? '';

    this.authService.cdc_login(certSerialNumber, ip).subscribe({
      next: async (res: any) => {
        await this.authService.set_usr_obj(res);
        window.dispatchEvent(new CustomEvent('sidebar-page:updatemenu'));

        // 導頁邏輯
        if (res.role_type) {
          const allowAccounts = this.commonService.isRoleAllow();
          if (allowAccounts.includes(res.useraccount)) {
            if (['1', '2'].includes(res.role_type)) {
              this.router.navigate(['/dashboard-Bureau']);
            } else if (['3', '4'].includes(res.role_type)) {
              this.router.navigate(['/dashboard-Bureau']);
            } else if (['5', '6', '7'].includes(res.role_type)) {
              this.router.navigate(['/dashboard']);
            }
          } else {
            if (['1', '2'].includes(res.role_type)) {
              this.router.navigate(['/parentsapplyAdmin']);
            } else if (['3', '4'].includes(res.role_type)) {
              this.router.navigate(['/parentsapplyHB']);
            } else if (['5', '6', '7'].includes(res.role_type)) {
              this.router.navigate(['/parentsapply']);
            }
          }
        } else {
          if (res.ProcessUnit === '0') {
            this.router.navigate(['/parentsapplyAdmin']);
          } else if (res.ProcessUnit === '1') {
            this.router.navigate(['/parentsapplyHB']);
          } else if (res.ProcessUnit === '2') {
            this.router.navigate(['/parentsapply']);
          }
        }

        // // 導頁邏輯
        // if (res.role_type) {
        //   if (res.role_type === '1' || res.role_type === '2') {
        //     this.router.navigate(['/parentsapplyAdmin']);
        //   } else if (res.role_type === '3' || res.role_type === '4') {
        //     this.router.navigate(['/parentsapplyHB']);
        //   } else if (['5', '6'].includes(res.role_type)) {
        //     this.router.navigate(['/parentsapply']);
        //   } else if (['7'].includes(res.role_type)) {
        //     this.router.navigate(['/bindingManagement']);
        //   }
        // } else {
        //   if (res.ProcessUnit === '0') {
        //     this.router.navigate(['/parentsapplyAdmin']);
        //   } else if (res.ProcessUnit === '1') {
        //     this.router.navigate(['/parentsapplyHB']);
        //   } else if (res.ProcessUnit === '2') {
        //     this.router.navigate(['/parentsapply']);
        //   }
        // }
      },
      error: async (error) => {
        console.error('登入錯誤:', error);
      }
    });
  }

  // 取得自然人憑證資訊

  //#endregion

  //#region hca登入
  hcaForm: any = this.formBuilder.group({
    pin: ['', Validators.required]
  });

  async hca_login() {
    const form_values = this.hcaForm.getRawValue();
    const pin = form_values.pin ?? '';

    if (!pin) return;

    this.loadingService.OpenLoading();
    const res: any = await this.hcaService.get_card_info(pin)
    this.loadingService.CloseLoading();

    if (res.success === 'N') {
      this.sweetAlertService.showAlert('error', '失敗', res.message);
      return;
    }

    const sn = res.object.card_sn ?? '';

    const ip = await this.getUserIP();

    this.authService.hca_login(sn, ip).subscribe({
      next: async (res: any) => {
        await this.authService.set_usr_obj(res);
        window.dispatchEvent(new CustomEvent('sidebar-page:updatemenu'));

        // 導頁邏輯
        if (res.role_type) {
          const allowAccounts = this.commonService.isRoleAllow();
          if (allowAccounts.includes(res.useraccount)) {
            if (['1', '2'].includes(res.role_type)) {
              this.router.navigate(['/dashboard-Bureau']);
            } else if (['3', '4'].includes(res.role_type)) {
              this.router.navigate(['/dashboard-Bureau']);
            } else if (['5', '6', '7'].includes(res.role_type)) {
              this.router.navigate(['/dashboard']);
            }
          } else {
            if (['1', '2'].includes(res.role_type)) {
              this.router.navigate(['/parentsapplyAdmin']);
            } else if (['3', '4'].includes(res.role_type)) {
              this.router.navigate(['/parentsapplyHB']);
            } else if (['5', '6', '7'].includes(res.role_type)) {
              this.router.navigate(['/parentsapply']);
            }
          }
        } else {
          if (res.ProcessUnit === '0') {
            this.router.navigate(['/parentsapplyAdmin']);
          } else if (res.ProcessUnit === '1') {
            this.router.navigate(['/parentsapplyHB']);
          } else if (res.ProcessUnit === '2') {
            this.router.navigate(['/parentsapply']);
          }
        }

        // 導頁邏輯
        // if (res.role_type) {
        //   if (res.role_type === '1' || res.role_type === '2') {
        //     this.router.navigate(['/parentsapplyAdmin']);
        //   } else if (res.role_type === '3' || res.role_type === '4') {
        //     this.router.navigate(['/parentsapplyHB']);
        //   } else if (['5', '6'].includes(res.role_type)) {
        //     this.router.navigate(['/parentsapply']);
        //   } else if (['7'].includes(res.role_type)) {
        //     this.router.navigate(['/bindingManagement']);
        //   }
        // } else {
        //   if (res.ProcessUnit === '0') {
        //     this.router.navigate(['/parentsapplyAdmin']);
        //   } else if (res.ProcessUnit === '1') {
        //     this.router.navigate(['/parentsapplyHB']);
        //   } else if (res.ProcessUnit === '2') {
        //     this.router.navigate(['/parentsapply']);
        //   }
        // }
      },
      error: async (error) => {
        console.error('登入錯誤:', error);
      }
    });

  }
  //#endregion
}
