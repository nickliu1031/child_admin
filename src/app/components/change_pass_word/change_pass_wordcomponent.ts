import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Observable, map, startWith } from 'rxjs';
import { FormBuilder, Validators } from '@angular/forms';
import { SweetAlertService } from '../../providers/services/sweetalert.service';


@Component({
  selector: 'change_pass_word',
  templateUrl: './change_pass_word.component.html',
  styleUrls: ['./change_pass_word.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class changePassWordComponent implements OnInit {

  constructor(
    private changeDetectorRef: ChangeDetectorRef,
    private sweetAlertService: SweetAlertService,
    private formBuilder: FormBuilder,
    private matDialogRef: MatDialogRef<changePassWordComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
  }

  //#region 初始化
  async ngOnInit() {
  }
  //#endregion

  //#region 表單功能
  // 密碼規則：至少一個小寫、一個大寫、一個數字和一個特殊字元
  passwordPattern: string = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*+]).{8,}$';

  Form: any = this.formBuilder.group({
    gcode: [{ value: '', disabled: false }, Validators.required],
    reset_password: [
      { value: '', disabled: false },
      [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(this.passwordPattern)
      ]
    ], // 新密碼 
    check_reset_password: [{ value: '', disabled: false }, Validators.required], // 確認新密碼
  });

  check_submit() {
    if (!this.need_same()) {
      return false
    }

    if (!this.Form.valid) {
      return false
    }
    return true
  }

  need_same() {
    if (this.Form.controls['reset_password'].value !== this.Form.controls['check_reset_password'].value) {
      return false;
    }
    return true;
  }
  //#endregion

  //#region 按鈕相關功能
  submit() {
    const raw = this.Form.getRawValue();
    return this.matDialogRef.close(raw);
  }

  close() {
    return this.matDialogRef.close();
  }

  async send_mail_gcode() {
    window.dispatchEvent(new CustomEvent('login:send_mail_gcode'));
    await this.sweetAlertService.showInfo('已發送驗證碼到您的信箱，請輸入郵件內的驗證碼');
  }
  //#endregion
  
}
