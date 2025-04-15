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

  async ngOnInit() {
  }

  regex = {
    clinc_code: /^[0-9]{1,5}$/,
    nurse_code: /^[a-zA-Z0-9]{1,20}$/,
    nurse_name: /^[\u4e00-\u9fa5]{1,50}$/,
    nurse_name_eng: /^[a-zA-Z0-9 ]{1,100}$/,
    older_first_age: /^[0-9]{1,3}$/
  };

  Form: any = this.formBuilder.group({
    gcode: ['', Validators.required],
    // reset_password: ['', Validators.required],
    reset_password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*+]).{8,}$') // 至少一個小寫、一個大寫、一個數字和一個特殊字元
    ]],
    check_reset_password: ['', Validators.required],
  });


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

  need_same() {
    if (this.Form.controls['reset_password'].value !== this.Form.controls['check_reset_password'].value) {
      return false;
    }
    return true;
  }

  async send_mail_gcode() {
    window.dispatchEvent(new CustomEvent('login:send_mail_gcode'));
    await this.sweetAlertService.showInfo('已發送驗證碼到您的信箱，請輸入郵件內的驗證碼');
  }

  
}
