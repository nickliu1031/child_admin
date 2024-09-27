import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CommonApiService } from '../providers/services/common-api.service';
import { CityArea } from '../../models/city-area.model'; // 匯入定義的型別

@Component({
  selector: 'app-contact-page',
  templateUrl: './contact-page.component.html',
  styleUrl: './contact-page.component.scss'
})
export class ContactPageComponent {
  cityAreaA: CityArea[] = []; // 儲存 AreaType='A' 的資料
  cityAreaB: CityArea[] = []; // 儲存 AreaType='B' 的資料
  filteredCityAreaB: CityArea[] = []; // 根據選取的 AreaCode 篩選後的 AreaType='B' 的資料
  selectedAreaCodeA: string | null = null; // 儲存選取的 AreaType='A' 的 AreaCode

  // 定義表單並設置 email 控件的驗證規則
  loginForm = new FormGroup({
    email: new FormControl('', [
      Validators.required,   // 必填驗證
      Validators.email       // 檢查是否為有效的電子郵件格式
    ])
  });

  // 建立表單並添加驗證
  verifyEmailForm = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.email  // 檢查是否為有效的電子郵件格式
    ]),
    verificationCode: new FormControl('', [
      Validators.required // 驗證碼必填
    ]),
    queryForm: new FormControl('', [
      Validators.required // 驗證碼必填
    ]),
  });

  queryForm = new FormGroup({
    caseNumber: new FormControl('', Validators.required), // 案件編號
    caseverificationCode: new FormControl('', Validators.required) // 驗證代碼
  });

  queryResultMessage = ''; // 查詢結果訊息
  showQueryResult = false; // 控制結果訊息的顯示

  showPopup = false; // 用於控制提示視窗的顯示狀態
  message = ''; // 提示訊息內容

  constructor(private http: HttpClient,private commonApiService: CommonApiService) {}

  // 方便取得 email 控件
  get email(): FormControl {
    return this.loginForm.get('email') as FormControl;
  }

  // 方便取得 verificationCode 控件
  get verificationCode(): FormControl {
    return this.verifyEmailForm.get('verificationCode') as FormControl;
  }

  // 方便取得案件編號控制項
  get caseNumber(): FormControl {
    return this.queryForm.get('caseNumber') as FormControl;
  }

  // 方便取得驗證代碼控制項
  get caseverificationCode(): FormControl {
    return this.queryForm.get('caseverificationCode') as FormControl;
  }

  // 表單提交並寄送完成mail
  onSubmit() {
    this.showPopupMessage('案件編號：241010P2303003  已送出成功!');
    if (this.verifyEmailForm.valid) {
      const email = this.verifyEmailForm.value.email;
      
      // 調用後端 API 寄送完成信
      this.http.post('https://api.example.com/send-finish-email', { email })
        .subscribe(response => {
          console.log('完成信件已寄送', response);
          this.showPopupMessage('案件編號：241010P2303003  已送出成功!');
        }, error => {
          console.error('寄送失敗', error);
        });
    } else {
      this.verifyEmailForm.markAllAsTouched(); // 顯示錯誤提示
    }
  }

  // 顯示提示訊息
  showPopupMessage(message: string) {
    this.message = message;
    this.showPopup = true; // 顯示彈出視窗
  }

  // 關閉提示訊息
  closePopup() {
    this.showPopup = false;
  }

  // 發送驗證碼的功能
  sendVerificationCode() {
    if (this.verifyEmailForm.get('email')?.valid) {
      const email = this.verifyEmailForm.get('email')?.value;
      
      // 調用後端 API 發送驗證碼
      this.http.post('https://api.example.com/send-verification-code', { email })
        .subscribe(response => {
          console.log('信箱驗證碼已發送', response);
        }, error => {
          console.error('信箱驗證碼發送失敗', error);
        });
    } else {
      this.verifyEmailForm.get('email')?.markAsTouched(); // 顯示 email 欄位錯誤
    }
  }

  // 查詢案件
  onQuery() {
    const caseNumber = this.queryForm.value.caseNumber?.trim();
    const caseverificationCode = this.queryForm.value.caseverificationCode?.trim();

    // 檢查是否有輸入案件編號和驗證代碼
    if (caseNumber === '' || caseverificationCode === '') {
      this.queryResultMessage = '請輸入案件編號和案件驗證代碼';
      this.showQueryResult = true;
      return;
    }
    else
    {
      // 呼叫 API 進行查詢
      this.http.post('https://api.example.com/query-case', { caseNumber, caseverificationCode })
      .subscribe(
        (response: any) => {
          // 假設回應結構為 { success: true, message: '進度訊息' }
          if (response.success) {
            this.queryResultMessage = `案件查詢成功，目前處理進度：${response.message}`;
          } else {
            this.queryResultMessage = '案件查詢失敗，查無此案件編號';
          }
          this.showQueryResult = true; // 顯示查詢結果
        },
        (error) => {
          // 錯誤處理
          this.queryResultMessage = '案件查詢失敗，查無此案件編號';
          this.showQueryResult = true; // 顯示查詢結果
        }
      );
    }

    
  }

  ngOnInit(): void {
    // 呼叫 API 獲取 CityArea 清單
    this.commonApiService.getCityArea().subscribe(
      (data) => {
        // 將資料根據 AreaType 分為 A 和 B
        this.cityAreaA = data.filter((area : any) => area.areaType === 'A');
        this.cityAreaB = data.filter((area : any) => area.areaType === 'B');
      },
      (error) => {
        console.error('Error fetching city area:', error);
      }
    );
  }

  // 當選擇第一層下拉選單 (AreaType='A') 的項目時執行
  // onAreaTypeAChange(areaCode: string): void {
  //   this.selectedAreaCodeA = areaCode;
  //   // 篩選符合選擇的 AreaCode 前兩碼相同的 AreaType='B' 的項目
  //   this.filteredCityAreaB = this.cityAreaB.filter(
  //     (area) => area.areaCode.startsWith(areaCode.substring(0, 2))
  //   );
  // }
  onAreaTypeAChange(event: Event): void {
    const target = event.target as HTMLSelectElement; // 將 EventTarget 轉型為 HTMLSelectElement
    const value = target.value;
  
    if (value) {
      this.selectedAreaCodeA = value;
      this.filteredCityAreaB = this.cityAreaB.filter((area) =>
        area.areaCode.startsWith(value.substring(0, 2))
      );
    }
  }

  
}
