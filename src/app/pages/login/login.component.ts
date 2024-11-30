import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  announcements = [
    { content: '【系統維護時段】每天凌晨00:20~03:30進行系統維護業務，不便之處敬請見諒！', date: '2024/10/25' },
    { content: '【系統停機通知】於113年12月25日（三）晚上18點至21點進行系統停機維護作業', date: '2024/12/20' },
    { content: '【教育訓練】113年度05/02、05/07、05/28「系統教育訓練課程」歡迎踴躍報名！', date: '2024/04/25' },
  ];


  activeTab = 'tab1'; // 預設選中的tab

  captchaImageUrl: string = ''; // 用於顯示驗證碼圖片的 URL
  captchaToken: string = ''; // 從後端取得的驗證碼 token

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  loginForm: FormGroup;
  hide = true;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router, private http: HttpClient) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  // onLogin(): void {
  //   const { username, password } = this.loginForm.value;
  //   this.authService.login(username, password).subscribe(() => {
  //     this.router.navigate(['/dashboard']); // Redirect on successful login
  //   });
  // }
  onLogin() {
    if (this.authService.user_obj['ProcessUnit'] === '1') {
      this.router.navigate(['/parentsapplyHB']);
    } else if (this.authService.user_obj['ProcessUnit'] === '2') {
      this.router.navigate(['/parentsapply']);
    }
  }

  // 加載驗證碼圖片
  loadCaptcha() {
    this.http.get('/api/captcha').subscribe({
      next: (response: any) => {
        this.captchaImageUrl = response.imageUrl;
        this.captchaToken = response.token;
      },
      error: (error) => {
        console.error('無法加載驗證碼:', error);
      },
    });
  }

  ngOnInit(): void {

    this.loadCaptcha();
  }
}
