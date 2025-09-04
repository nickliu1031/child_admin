import { ChangeDetectionStrategy, Component, OnInit, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup, FormControl, FormArray, Validators } from '@angular/forms';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';
import { ChildCaseService } from './../../providers/services/child-case.service'
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SweetAlertService } from '../../providers/services/sweetalert.service'
import { combineLatest } from 'rxjs';



@Component({
  selector: 'app-case-referral',
  templateUrl: './case-referral.component.html',
  styleUrl: './case-referral.component.scss',
})
export class CaseReferralComponent {
  // Form: any;
  start = true;
  mode: string = '';
  CaseInfo: any;
  referralData: any = null;
  ReferralAnswer: any;

  user_obj: any = {};

  constructor(
    private appInitializationService: AppInitializationService,
    private router: Router,
    private commonApiService: CommonApiService,
    private childCaseService: ChildCaseService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private sweetAlertService: SweetAlertService,
    private dialogRef: MatDialogRef<CaseReferralComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  async ngOnInit() {
    this.start = true;
    this.CaseInfo = this.childCaseService.getChildCaseInfo();

    // 取得幼兒基本資料
    if (this.data.mode === 'edit') {
      this.referralData = this.data.FormItem;
    }

    // 取得答案
    if (this.data.FormItem) {
      this.ReferralAnswer = await this.get_referral_answer(this.data.FormItem);
    }

    // 套用欄位邏輯
    this.form_change();

    // ✅ 這裡再建立表單
    // this.initForm();
  }

  //#region 欄位功能
  Form: any = this.formBuilder.group({
    //牙齒塗氟
    ToothMI: [{ value: null, disabled: false }],
    ToothExcuteDate: [{ value: null, disabled: false }],
    ToothMemo: [{ value: null, disabled: false }],

    //新生兒延長性黃疸
    CheckJaundice4: [{ value: null, disabled: false }],
    CheckJaundice1: [{ value: null, disabled: false }],
    CheckJaundice1Txt: [{ value: null, disabled: true }],
    CheckJaundice2: [{ value: null, disabled: false }],
    CheckJaundice3Txt: [{ value: null, disabled: true }],
    SelfDetection: [{ value: null, disabled: false }],
    DBil: [{ value: null, disabled: false }],
    DTBil: [{ value: null, disabled: false }],
    JaundiceExcuteDate: [{ value: null, disabled: true }],
    JaundiceMemo: [{ value: null, disabled: false }],

    //疑似發展遲緩
    SDExcuteDate: [{ value: null, disabled: false }],
    SDMemo: [{ value: null, disabled: false }],

    //疑似脆弱家庭
    HighRisk: [{ value: null, disabled: false }],
    Negligence: [{ value: null, disabled: false }],
    ReportNum: [{ value: null, disabled: true }],
    SuspectedExcuteDate: [{ value: null, disabled: true }],
    SuspectedMemo: [{ value: null, disabled: false }],
  });

  form_change() {
    // 監聽 CheckJaundice1
    this.Form.get('CheckJaundice1')?.valueChanges.subscribe((checked: boolean) => {
      if (checked) {
        this.Form.get('CheckJaundice1Txt').setValidators([Validators.required]);
        this.Form.get('CheckJaundice1Txt').enable();
        this.Form.get('JaundiceExcuteDate').setValidators([Validators.required]);
        this.Form.get('JaundiceExcuteDate').enable();
      } else {
        this.Form.get('CheckJaundice1Txt').clearValidators();
        this.Form.get('CheckJaundice1Txt').disable();
        this.Form.get('CheckJaundice1Txt').setValue(null);

        const CheckJaundice2 = this.Form.get('CheckJaundice2')?.value;
        const SelfDetection = this.Form.get('SelfDetection')?.value;

        if (!CheckJaundice2 && !SelfDetection) {
          this.Form.get('JaundiceExcuteDate').clearValidators();
          this.Form.get('JaundiceExcuteDate').disable();
          this.Form.get('JaundiceExcuteDate').setValue(null);
        }
      }
      this.Form.get('CheckJaundice1Txt').updateValueAndValidity();
      this.Form.get('JaundiceExcuteDate').updateValueAndValidity();
    });

    // 監聽 CheckJaundice2
    this.Form.get('CheckJaundice2')?.valueChanges.subscribe((checked: boolean) => {
      if (checked) {
        this.Form.get('CheckJaundice3Txt').setValidators([Validators.required]);
        this.Form.get('CheckJaundice3Txt').enable();
        this.Form.get('JaundiceExcuteDate').setValidators([Validators.required]);
        this.Form.get('JaundiceExcuteDate').enable();
      } else {
        this.Form.get('CheckJaundice3Txt').clearValidators();
        this.Form.get('CheckJaundice3Txt').disable();
        this.Form.get('CheckJaundice3Txt').setValue(null);

        const CheckJaundice1 = this.Form.get('CheckJaundice1')?.value;
        const SelfDetection = this.Form.get('SelfDetection')?.value;

        if (!CheckJaundice1 && !SelfDetection) {
          this.Form.get('JaundiceExcuteDate').clearValidators();
          this.Form.get('JaundiceExcuteDate').disable();
          this.Form.get('JaundiceExcuteDate').setValue(null);
        }
      }
      this.Form.get('CheckJaundice3Txt').updateValueAndValidity();
      this.Form.get('JaundiceExcuteDate').updateValueAndValidity();
    });

    // 監聽 SelfDetection
    this.Form.get('SelfDetection')?.valueChanges.subscribe((checked: boolean) => {
      if (checked) {
        this.Form.get('JaundiceExcuteDate').setValidators([Validators.required]);
        this.Form.get('JaundiceExcuteDate').enable();
      } else {
        const CheckJaundice1 = this.Form.get('CheckJaundice1')?.value;
        const CheckJaundice2 = this.Form.get('CheckJaundice2')?.value;

        if (!CheckJaundice1 && !CheckJaundice2) {
          this.Form.get('JaundiceExcuteDate').clearValidators();
          this.Form.get('JaundiceExcuteDate').disable();
          this.Form.get('JaundiceExcuteDate').setValue(null);
        }
      }
      this.Form.get('JaundiceExcuteDate').updateValueAndValidity();
    });

    // 監聽 HighRisk
    this.Form.get('HighRisk')?.valueChanges.subscribe((checked: boolean) => {
      if (checked) {
        this.Form.get('SuspectedExcuteDate').setValidators([Validators.required]);
        this.Form.get('ReportNum').setValidators([Validators.required]);
        this.Form.get('SuspectedExcuteDate').enable();
        this.Form.get('ReportNum').enable();
      } else {
        const Negligence = this.Form.get('Negligence')?.value;

        if (!Negligence) {
          this.Form.get('ReportNum').clearValidators();
          this.Form.get('ReportNum').disable();
          this.Form.get('ReportNum').setValue(null);
          this.Form.get('SuspectedExcuteDate').clearValidators();
          this.Form.get('SuspectedExcuteDate').disable();
          this.Form.get('SuspectedExcuteDate').setValue(null);
        }
      }
      this.Form.get('SuspectedExcuteDate').updateValueAndValidity();
      this.Form.get('ReportNum').updateValueAndValidity();
    });

    // 監聽 Negligence
    this.Form.get('Negligence')?.valueChanges.subscribe((checked: boolean) => {
      if (checked) {
        this.Form.get('SuspectedExcuteDate').setValidators([Validators.required]);
        this.Form.get('ReportNum').setValidators([Validators.required]);
        this.Form.get('SuspectedExcuteDate').enable();
        this.Form.get('ReportNum').enable();
      } else {
        const HighRisk = this.Form.get('HighRisk')?.value;

        if (!HighRisk) {
          this.Form.get('ReportNum').clearValidators();
          this.Form.get('ReportNum').disable();
          this.Form.get('ReportNum').setValue(null);
          this.Form.get('SuspectedExcuteDate').clearValidators();
          this.Form.get('SuspectedExcuteDate').disable();
          this.Form.get('SuspectedExcuteDate').setValue(null);
        }
      }
      this.Form.get('SuspectedExcuteDate').updateValueAndValidity();
      this.Form.get('ReportNum').updateValueAndValidity();
    });
  }
  //#endregion

  // 建立表單
  // initForm() {
  //   if (!this.referralData?.referral_items) {
  //     console.error('referral_items 尚未初始化');
  //     return;
  //   }

  //   const formGroups = this.referralData.referral_items.map((item: any) =>
  //     this.formBuilder.group({
  //       // ✅ 每個 title 為 FormGroup，允許 checked: true | null
  //       title: this.formBuilder.array(
  //         (item.title ?? []).map((t: any) =>
  //           this.formBuilder.group({
  //             text: [t.text || t], // 若為字串則直接存
  //             checkbox: [!!t.checkbox],
  //             input: [!!t.input],
  //             checked: [t.hasOwnProperty('checked') ? t.checked : null],
  //             show: [t.hasOwnProperty('show') ? t.show : null]
  //           })
  //         )
  //       ),

  //       remark: [item.remark ?? ''],

  //       date: this.formBuilder.array(
  //         (item.date ?? []).map((d: string) => new FormControl(d))
  //       ),

  //       contain: this.formBuilder.array(
  //         (item.contain ?? []).map((c: any) =>
  //           this.formBuilder.group({
  //             text: [c.text ?? ''],
  //             checkbox: [!!c.checkbox],
  //             input: [!!c.input],
  //             link: [c.link ?? null],
  //             answer: [c.answer ?? ''],
  //             checked: [c.hasOwnProperty('checked') ? c.checked : null]
  //           })
  //         )
  //       )
  //     })
  //   );

  //   this.Form = this.formBuilder.group({
  //     referral_items: this.formBuilder.array(formGroups)
  //   });
  // }

  get referralItems(): FormArray {
    return this.Form.get('referral_items') as FormArray;
  }
  //#endregion

  //#region 按鈕功能
  async onSave(): Promise<void> {
    if (!this.requiredCheck()) return;

    const formValue = this.Form.getRawValue();
    const CheckJaundice4 = this.Form.get('CheckJaundice4')?.value;

    // 如果勾選"出生後6個月停止追蹤"，轉介日期改非必填
    if (CheckJaundice4) {
      this.Form.get('JaundiceExcuteDate').clearValidators();
      this.Form.get('JaundiceExcuteDate').updateValueAndValidity();
    }

    // 統一顯示資料缺少資訊
    if (!this.Form.valid) {
      const invalidFields = Object.keys(this.Form.controls)
        .filter(key => {
          const control = this.Form.controls[key];
          return control.enabled && control.hasError('required');
        });

      const fieldNames: { [key: string]: string } = {
        CheckJaundice1Txt: '第2項：請填寫「檢驗所名稱」',
        CheckJaundice3Txt: '第2項：請填寫「診所/醫院名稱」',
        JaundiceExcuteDate: '第2項：請填寫「通報/轉介日期」',
        SuspectedExcuteDate: '第4項：請填寫「通報/轉介日期」',
        ReportNum: '第4項：請填寫「案件編號」',
      };

      const missingFields = invalidFields.map(key => fieldNames[key] || key);
      await this.sweetAlertService.showError(`${missingFields.join('<br>')}`);
      return;
    }

    let data_import = {
      ...formValue,
      PrincipalID: this.CaseInfo.CaseID,
      CreateDate: new Date()
    };

    if (this.ReferralAnswer) {
      data_import.RFID = this.ReferralAnswer.RFID;
    }

    let isMgmtRecord = false;
    if (data_import.JaundiceExcuteDate || data_import.SuspectedExcuteDate) {
      isMgmtRecord = true
    }


    this.childCaseService.updatereferralForm(data_import).subscribe({
      next: async (response: any) => {
        if (response) {
          if (isMgmtRecord && this.data.mode === 'add') {
            const confirm = await this.sweetAlertService.showConfirm(
              '新增確認',
              '本次新增資料含「牙齒塗氟」或「新生兒延長性黃疸」轉介紀錄，請留意是否需新增『個案管理紀錄』！按否結束，按是跳到個案管理紀錄畫面');
            if (confirm.isConfirmed) {
              this.sweetAlertService.showSuccess('通報轉介單儲存成功');
              this.router.navigate(['/childCaseContent/caseMgmtRecord']);
            } else {
              this.sweetAlertService.showSuccess('通報轉介單儲存成功');
            }
          } else {
            this.sweetAlertService.showSuccess('通報轉介單儲存成功');
          }

          this.dialogRef.close('refresh');
        } else {
          this.sweetAlertService.showError('通報轉介單儲存失敗');
        }
      },
      error: () => this.sweetAlertService.showError('通報轉介單儲存失敗')
    });
  }

  onClose(): void {
    this.dialogRef.close();
  }

  async requiredCheck(): Promise<boolean> {
    const ToothDate = this.Form.get('ToothExcuteDate')?.value;
    const c1 = this.Form.get('CheckJaundice1')?.value;
    const c2 = this.Form.get('CheckJaundice2')?.value;
    const selfDetection = this.Form.get('SelfDetection')?.value;
    const SDExcuteDate = this.Form.get('SDExcuteDate')?.value;
    const HighRisk = this.Form.get('HighRisk')?.value;
    const Negligence = this.Form.get('Negligence')?.value;

    const formValues = this.Form.value;

    this.Form.markAllAsTouched();

    if (!ToothDate && !c1 && !c2 && !selfDetection && !SDExcuteDate && !HighRisk && !Negligence) {
      await this.sweetAlertService.showError('至少需勾選一項並填寫說明');
      return false;
    }

    return true;
  }
  //#endregion

  //#region 取得資料
  async get_referral_answer(item: any) {
    if (!item.RFID) {
      return [];
    }

    return new Promise((resolve, reject) => {
      this.childCaseService.getVisitAnswer({ RFID: item.RFID }).subscribe({
        next: (response: any) => {
          if (response) {
            resolve(response); // 直接回傳整個物件
          } else {
            resolve({}); // 若不是陣列就回傳空物件
          }
        },
        error: (error: any) => {
          reject(error);
        }
      });
    });
  }
  //#endregion
}
