import { Component, ViewChild, ElementRef, AfterViewInit, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CommonApiService } from '../providers/services/common-api.service';
import { CityArea } from '../../models/city-area.model';
import { HospitalOrgan } from '../../models/hospital-organ.model';
import { ParentApplyService } from '../providers/services/parent-apply.service'; 
import { VerificationService } from '../providers/services/verification.service'; 


@Component({
  selector: 'app-contact-page',
  templateUrl: './contact-page.component.html',
  styleUrl: './contact-page.component.scss'
})
export class ContactPageComponent implements OnInit {
  cityAreaA: CityArea[] = []; // 儲存 AreaType='A' 的資料
  cityAreaB: CityArea[] = []; // 儲存 AreaType='B' 的資料
  filteredCityAreaB: CityArea[] = []; //AreaCode 篩選後的 AreaType='B' 的資料
  selectedAreaCodeA: string | null = null; // AreaType='A' 的 AreaCode
  selectedAreaCodeB: string | null = null;
  hospitalOrgans: HospitalOrgan[] = [];

  contactStatus: string | null = null;
  contactStatusDesc: string | null = null;
  errorMessage: string | null = null;
  contactForm: FormGroup;

  queryResultMessage = ''; // 查詢結果訊息
  showQueryResult = false; // 控制結果訊息的顯示

  showPopup = false; // 用於控制提示視窗的顯示狀態
  message = ''; // 提示訊息內容

  captchaImageUrl: string = ''; // 用於顯示驗證碼圖片的 URL
  captchaToken: string = ''; // 從後端取得的驗證碼 token

  isSubmitDisabled: boolean = false; // 控制 "送出" 按鈕是否disable
  submitMessage: string | null = null;
  @ViewChild('citySelectA', { static: false }) citySelectA!: ElementRef<HTMLSelectElement>;

  constructor(
    private http: HttpClient,
    private commonApiService: CommonApiService, 
    private parentApplyService: ParentApplyService, 
    private fb: FormBuilder,
    private verificationService: VerificationService, 
  ) {
    // 初始化表單並設置預設值
    this.contactForm = this.fb.group({
      contactName: [{ value: '', disabled: false }], // 家長聯絡姓名 
      contactTel: [{ value: '', disabled: false }], // 家長聯絡電話
      email: [{ value: '', disabled: false },[Validators.required, Validators.email]], // 家長聯絡信箱
      verificationCode: [{ value: '', disabled: false }], //驗證碼
      kidsBD: [{ value: '', disabled: false }], // 幼兒出生年月日
      livingCityCode: [{ value: '', disabled: false }], // 現居所在縣市
      livingAreaCode: [{ value: '', disabled: false }], // 現居所在區域
      kidsHopsCode: [{ value: '', disabled: false }], // 選擇加入的醫院機構代碼
      kidsHopsName: [{ value: '', disabled: false }], // 選擇加入的醫院機構名稱
      caseNumber: [{ value: '', disabled: false }], // 案件代碼
      caseverificationCode: [{ value: '', disabled: false }], //案件驗證代碼
      captchaInput: ['', Validators.required],  //驗證碼
    });

  }

  // 方便取得 email 控件
  get email() {
    return this.contactForm.get('email');
  }

  // 方便取得 verificationCode 控件
  get verificationCode() {
    return this.contactForm.get('verificationCode');
  }

  // 方便取得案件編號控制項
  get caseNumber() {
    return this.contactForm.get('caseNumber');
  }

  // 方便取得驗證代碼控制項
  get caseverificationCode() {
    return this.contactForm.get('caseverificationCode');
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

  // 表單提交並寄送完成mail
  onSubmit() {
    //if (this.contactForm.valid) {

      const captchaInput = this.contactForm.value.captchaInput;
      const formData = this.contactForm.value;
      const email = this.contactForm.value.email;
      const verificationCode = this.contactForm.value.verificationCode;
      const data = {
          email: email,
          verificationCode: verificationCode,
          ContacCaseNO: formData.caseNumber,
          ContacteMail: formData.email,
          ContactName: formData.contactName,
          ContactTel: formData.contactTel,
          KidsBD: formData.kidsBD,
          LivingCityCode: formData.livingCityCode,
          LivingAreaCode: formData.livingAreaCode,
          KidsHopsCode: formData.kidsHopsCode,
          KidsHopsName: formData.kidsHopsName,
      };
      // 將驗證碼 token 與輸入的值發送至後端驗證
      this.http.post('/api/captcha/validate', { token: this.captchaToken, input: captchaInput }).subscribe({
        next: (validationResponse: any) => {
          if (validationResponse.valid) {

            // 繼續其他表單提交邏輯
            //  VerificationService insert或update
            // this.verificationService.validateAndSave(data).subscribe(
            //   (response) => {
            //     console.log('資料已保存', response);
            //     this.submitMessage = '資料已成功提交';
            //   },
            //   (error) => {
            //     console.error('資料保存失敗', error);
            //     this.submitMessage = '驗證碼無效或已過期，請重試';
            //   }
            // );
            // 呼叫後端 API 提交資料
            this.http.post<{ ContacCaseNO: string; CaseVerifyCode: string }>(
              '/api/verification/submit',
              data
            ).subscribe(
              (response) => {
                const { ContacCaseNO, CaseVerifyCode } = response;

                // 顯示彈出訊息
                this.showPopupMessage(`案件編號：${ContacCaseNO} 已送出成功!`);

                // 呼叫後端 API 寄送完成信
                this.http.post('/api/verification/send-finish-email', {
                  email,
                  ContacCaseNO,
                  CaseVerifyCode,
                }).subscribe(
                  (emailResponse) => {
                    console.log('完成信件已寄送', emailResponse);
                  },
                  (error) => {
                    console.error('寄送失敗', error);
                  }
                );
              },
              (error) => {
                console.error('提交資料失敗', error); 
                if (error.status === 400) {
                  console.error('錯誤詳情:', error.error);
                }
              }
            );
          } else {
            alert('驗證碼錯誤，請重新輸入');
            this.loadCaptcha();
          }
        },
        error: (error) => {
          console.error('驗證碼驗證失敗:', error);
        },
      });
    //} else {
    //  this.contactForm.markAllAsTouched(); // 顯示表單中的錯誤
    //}

    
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

  //寄送信件驗證碼
  sendVerificationCode() {
    if (this.contactForm.get('email')?.valid) {
      const email = this.contactForm.get('email')?.value;

      // 使用 VerificationService 調用後端 API 發送驗證碼
      this.verificationService.sendverificationcode(email).subscribe(
        (response: any) => {
          console.log('信箱驗證碼已發送', response);
          alert('信箱驗證碼已發送!\n【若在十分鐘內未收到信件，請再確認Email是否有登打正確】');
        },
        (error: any) => {
          console.error('信箱驗證碼發送失敗', error);
          alert('信箱驗證碼發送失敗');
        }
      );
    } else {
      this.contactForm.get('email')?.markAsTouched(); // 顯示 email 欄位錯誤
    }
  }

  
  // 查詢案件
  onQuery() {

    const caseNumber = this.contactForm.value.caseNumber?.trim();
    const caseverificationCode = this.contactForm.value.caseverificationCode?.trim();

    // 檢查是否有輸入案件編號和驗證代碼
    if (caseNumber === '' || caseverificationCode === '') {
      this.queryResultMessage = '請輸入案件編號和案件驗證代碼';
      this.showQueryResult = true;
      return;
    }
    else
    {
      
      // 呼叫 API 進行查詢
      this.parentApplyService.queryCase(caseNumber, caseverificationCode).subscribe(
        (response: any) => {
        // 回應結構為 { success: true, message: '進度訊息' }
        if (response.success) {
          const record = response.object[0]; 
          this.contactStatus = record.ContactStatus?.trim();
          this.contactStatusDesc = record.ContactStatusDesc?.trim();
          //this.contactName = record.ContactName;     // 取得 ContactName 值
          this.errorMessage = null;                  // 清除錯誤訊息
          const formattedKidsBD = this.formatDate(record.KidsBD);

          this.onAreaTypeAChange({target: { value: record.LivingCityCode }})
          this.onAreaTypeBChange({target: { value: record.LivingAreaCode }})
          this.onHospitalChange({target: { value: record.KidsHopsCode }})

          // 使用 patchValue 更新表單值
          this.contactForm.patchValue({
            contactName: record.ContactName,
            contactTel: record.ContactTel,
            email: record.ContacteMail,
            verificationCode: record.CaseVerifyCode,
            kidsBD: formattedKidsBD,
            livingCityCode: record.LivingCityCode,
            livingAreaCode: record.LivingAreaCode,
            kidsHopsCode: record.KidsHopsCode,
            kidsHopsName: record.KidsHopsName,
          });          
          
          if (this.contactStatus == '1') {  //1-待衛生局處理, 各欄位可修改
            this.queryResultMessage = `案件查詢成功，目前處理進度：${this.contactStatusDesc}<br>下方資料為您當時填寫內容，若需修改可異動後重新送出。`;
            
            this.contactForm.get('contactName')?.enable(); 
            this.contactForm.get('contactTel')?.enable();
            this.contactForm.get('email')?.enable();
            this.contactForm.get('verificationCode')?.enable();
            this.contactForm.get('kidsBD')?.enable();
            this.contactForm.get('livingCityCode')?.enable();
            this.contactForm.get('livingAreaCode')?.enable();
            this.contactForm.get('kidsHopsCode')?.enable();

            this.isSubmitDisabled = false;
          }
          else if (this.contactStatus !== null && ['2', '3', '4', '5'].includes(this.contactStatus)) //各欄位可修改不可修改, 送出按鈕disable
          {
            this.queryResultMessage = `案件查詢成功，目前處理進度：${this.contactStatusDesc}<br>下方資料為您當時填寫內容。`;

            this.contactForm.get('contactName')?.disable(); 
            this.contactForm.get('contactTel')?.disable();
            this.contactForm.get('email')?.disable();
            this.contactForm.get('verificationCode')?.disable();
            this.contactForm.get('kidsBD')?.disable();
            this.contactForm.get('livingCityCode')?.disable();
            this.contactForm.get('livingAreaCode')?.disable();
            this.contactForm.get('kidsHopsCode')?.disable();

            this.isSubmitDisabled = true;
          }
          else {
            this.queryResultMessage = '案件查詢失敗，查無此案件編號';
          }

          
          
        } else {
          this.queryResultMessage = '案件查詢失敗，查無此案件編號';
        }
        this.showQueryResult = true; 
      },
      (error) => {
        // 錯誤處理
        this.queryResultMessage = '案件查詢失敗，查無此案件編號';
        this.showQueryResult = true; 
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

    this.loadCaptcha();
  }

  //當選擇第一層下拉選單 (AreaType='A') 的項目時執行
  onAreaTypeAChange(event: any): void {
    const target = event.target as HTMLSelectElement; // 將 EventTarget 轉型為 HTMLSelectElement
    const value = target.value;
  
    if (value) {
      this.selectedAreaCodeA = value;
      this.contactForm.patchValue({ livingCityCode: value });
      // 篩選符合的區域並顯示在 citySelectB
      this.filteredCityAreaB = this.cityAreaB.filter((area) =>
        area.areaCode.startsWith(value.substring(0, 2))
      );
      this.contactForm.patchValue({ LivingCityCode: value });
    } else {
      // 重置相關選項和資料
      this.selectedAreaCodeA = null;
      this.selectedAreaCodeB = null;
      this.filteredCityAreaB = [];
      this.hospitalOrgans = [];
      this.contactForm.patchValue({ livingCityCode: null, livingAreaCode: null, kidsHopsCode: null });
    }
  }

  // 當選擇 AreaType='B' 的選項後執行
  onAreaTypeBChange(event: any): void {
    const target = event.target as HTMLSelectElement;
    const value = target.value;

    if (value) {
      this.selectedAreaCodeB = value;
      this.contactForm.patchValue({ livingAreaCode: value }); 
      // 呼叫 API 取得符合的 HospitalOrgan 資料
      this.commonApiService.getHospitalOrganByAreaCode(value).subscribe(
        (data: HospitalOrgan[]) => {
          this.hospitalOrgans = data; // 更新醫院機構列表，觸發 hospitalSelect 啟用
        },
        (error) => {
          console.error('Error fetching hospital organs:', error);
        }
      );
      this.contactForm.patchValue({ LivingAreaCode: value });
    } else {
      // 重置醫院機構資料
      this.selectedAreaCodeB = null;
      this.hospitalOrgans = [];
      this.contactForm.patchValue({ livingAreaCode: null, kidsHopsCode: null });
    }
  }

  // 當選擇醫院機構時，更新表單值
  onHospitalChange(event: any): void {
    const target = event.target as HTMLSelectElement;
    const value = target.value;
    const selectedOrganCode = target.value;

    //this.contactForm.patchValue({ kidsHopsCode: value || null });
    const selectedOrgan = this.hospitalOrgans.find(organ => organ.OrganCode === selectedOrganCode);

    // 設定選擇的 OrganCode 和 OrganName 到表單中
    if (selectedOrgan) {
      this.contactForm.patchValue({
        kidsHopsCode: selectedOrgan.OrganCode,
        kidsHopsName: selectedOrgan.OrganName,
      });
    } else {
      // 如果沒有選擇或選擇清空，重置 kidsHopsCode 和 kidsHopsName
      this.contactForm.patchValue({
        kidsHopsCode: null,
        kidsHopsName: null,
      });
    }
  }

  // 清除表單
  clearForm() {
    this.contactForm.reset(); 
    this.contactForm.enable();
    this.loadCaptcha(); 
    this.isSubmitDisabled = false;
  }


  private formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    // 將日期轉換為 YYYY-MM-DD 格式
    return date.toISOString().split('T')[0];
  }

  
  

  
}
