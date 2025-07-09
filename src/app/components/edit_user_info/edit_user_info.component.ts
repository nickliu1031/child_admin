import { Component, OnInit, ChangeDetectionStrategy, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../pages/auth/auth.service';
import { LoadingService } from '../../providers/services/loading.service';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { CommonApiService } from '../../providers/services/common-api.service';
import { IdNumberValidator } from '../../providers/services/verification.service';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { HcaService } from '../../providers/services/hca.service';
import { MoicaService } from '../../providers/services/moica.service';

@Component({
  selector: 'edit_user_info',
  templateUrl: './edit_user_info.component.html',
  styleUrls: ['./edit_user_info.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class editUserInfoComponent implements OnInit {
  user_obj: any;
  ori_data: any;

  showPasswordFields = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private loadingService: LoadingService,
    private commonApiService: CommonApiService,
    private sweetAlertService: SweetAlertService,
    private appInitializationService: AppInitializationService,
    private hcaService: HcaService,
    private moicaService: MoicaService,
    private matDialogRef: MatDialogRef<editUserInfoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
  }

  //#region 初始化
  async ngOnInit() {
    // 初始化登入用戶資料
    this.user_obj = this.authService.get_usr_obj();

    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        this.loadingService.OpenLoading();

        // 取得表單資料
        if (this.user_obj) {
          this.ori_data = await this.get_data();
        }

        // 初始化表單
        if (this.ori_data) {
          await this.form_item_init();
        }


      } catch (error) {
        console.error('初始化過程中發生錯誤:', error);
      } finally {
        this.loadingService.CloseLoading();
      }
    });
  }
  //#endregion

  //#region 表單功能
  // 密碼規則：至少一個小寫、一個大寫、一個數字和一個特殊字元
  passwordPattern: string = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*+]).{8,}$';

  Form: any = this.fb.group({
    c_name: [{ value: '', disabled: false }, Validators.required], // 姓名
    idno: [{ value: '', disabled: false }, IdNumberValidator()], // 身分證字號
    email: [{ value: '', disabled: false }, [Validators.required, Validators.email]], // 電子信箱
    jobtitle: [{ value: '', disabled: false }], // 職稱
    cellphone: [{ value: '', disabled: false }], // 連絡電話
    original_password: [{ value: '', disabled: false }, Validators.required], // 原密碼
    new_password: [{ value: '', disabled: false }], // 新密碼 
    check_new_password: [{ value: '', disabled: false }], // 確認新密碼

    CardBindingStatus: [{ value: '', disabled: true }], // 醫師憑證卡綁定狀態
    pin: [{ value: '', disabled: false }], // pin

    CdcCardBindingStatus: [{ value: '', disabled: true }], // 自然人憑證卡綁定狀態
    cdc_pin: [{ value: '', disabled: false }], // pin
  });

  async form_item_init() {
    const user = this.user_obj;

    const patchData = {
      c_name: this.ori_data.c_name || '',
      idno: this.ori_data.idno || '',
      email: this.ori_data.email || '',
      jobtitle: this.ori_data.jobtitle || '',
      cellphone: this.ori_data.cellphone || '',
      CardBindingStatus: this.ori_data.DoctorCard || '',
      CdcCardBindingStatus: this.ori_data.ChcCard || ''
    };

    // 先使用 patchValue 來更新整個表單
    this.Form.patchValue(patchData, { emitEvent: false });

    if (user.role_type === '7') {
      this.Form.get('email')?.disable({ emitEvent: false });
    }

    // this.Form.get('CardBindingStatus')?.valueChanges.subscribe((value: any) => {
    //   if (!value) {
    //     this.Form.get('CardBindingStatus')?.setValue('-', { emitEvent: false });
    //   }
    // });
  }

  need_same() {
    if (this.Form.controls['new_password'].value !== this.Form.controls['check_new_password'].value) {
      return false;
    }
    return true;
  }
  //#endregion

  //#region 獲取資料功能
  async get_data() {
    const account_id = this.user_obj.account_id;

    // 檢查 OrganName 是否為空或 undefined
    if (!account_id) {
      return Promise.resolve({}); // 直接回傳空物件
    }

    const data_import = { account_id };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_list(data_import).subscribe(
        (response: any[]) => { // 直接將 response 視為陣列
          if (Array.isArray(response) && response.length > 0) {
            resolve(response[0]); // 取第一個元素
          } else {
            resolve({}); // 回傳空物件
          }
        },
        (error) => {
          reject(error);
        }
      );
    });
  }
  //#endregion

  //#region 按鈕相關功能
  close() {
    return this.matDialogRef.close();
  }

  check_submit() {
    if (!this.need_same()) {
      return false
    }

    if (!this.Form.valid) {
      return false
    }

    return true
  }

  submit() {
    const raw = this.Form.getRawValue();
    return this.matDialogRef.close(raw);
  }

  // 變更密碼
  togglePasswordFields() {
    this.showPasswordFields = !this.showPasswordFields;

    const newPasswordControl = this.Form.get('new_password');
    const checkNewPasswordControl = this.Form.get('check_new_password');

    // 設定變更密碼欄位檢查條件
    if (this.showPasswordFields) {
      newPasswordControl?.setValidators([
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(this.passwordPattern)
      ]);
      checkNewPasswordControl?.setValidators([Validators.required]);
    } else {
      newPasswordControl?.clearValidators();
      checkNewPasswordControl?.clearValidators();
      newPasswordControl?.setValue('');
      checkNewPasswordControl?.setValue('');
    }

    // 更新欄位
    newPasswordControl?.updateValueAndValidity();
    checkNewPasswordControl?.updateValueAndValidity();
  }

  async docCardBinding() {
    const pin = this.Form.controls['pin'].value;
    if (!pin) return;

    this.loadingService.OpenLoading();
    const res: any = await this.hcaService.get_card_info(pin)
    this.loadingService.CloseLoading();

    if (res.success === 'N') {
      this.sweetAlertService.showAlert('error', '失敗', res.message);
      return;
    }

    const sn = res.object.card_sn ?? '';

    this.Form.controls['CardBindingStatus'].setValue(sn);
  }
  async cdcCardBinding() {
    const pin = this.Form.controls['cdc_pin'].value;
    if (!pin) return;

    this.loadingService.OpenLoading();
    const res: any = await this.moicaService.MakeSignature(pin);
    this.loadingService.CloseLoading();

    if (res.success === 'N') {
      this.sweetAlertService.showAlert('error', '失敗', res.message);
      return;
    }

    const sn = res.object.certb64 ?? '';

    this.Form.controls['CdcCardBindingStatus'].setValue(sn);
  }
  //#endregion

}
