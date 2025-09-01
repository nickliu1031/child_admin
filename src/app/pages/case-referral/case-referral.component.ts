import { ChangeDetectionStrategy, Component, OnInit, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup, FormControl, FormArray } from '@angular/forms';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';
import { ChildCaseService } from './../../providers/services/child-case.service'
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SweetAlertService } from '../../providers/services/sweetalert.service'



@Component({
  selector: 'app-case-referral',
  templateUrl: './case-referral.component.html',
  styleUrl: './case-referral.component.scss',
})
export class CaseReferralComponent {
  Form: any;
  start = true;
  mode: string = '';
  CaseInfo: any;
  referralData: any = null;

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

    if (this.data.mode === 'add') {
      // ➕ 新增：取得空白表單
      const referral: any = await this.getReferralForm();
      this.referralData = referral[0];
    } else if (this.data.mode === 'edit') {
      // ✏️ 編輯：直接用傳入的資料
      this.referralData = this.data.FormItem;
    }

    // ✅ 這裡再建立表單
    this.initForm();
  }

  // 建立表單
  initForm() {
    if (!this.referralData?.referral_items) {
      console.error('referral_items 尚未初始化');
      return;
    }

    const formGroups = this.referralData.referral_items.map((item: any) =>
      this.formBuilder.group({
        // ✅ 每個 title 為 FormGroup，允許 checked: true | null
        title: this.formBuilder.array(
          (item.title ?? []).map((t: any) =>
            this.formBuilder.group({
              text: [t.text || t], // 若為字串則直接存
              checkbox: [!!t.checkbox],
              input: [!!t.input],
              checked: [t.hasOwnProperty('checked') ? t.checked : null],
              show: [t.hasOwnProperty('show') ? t.show : null]
            })
          )
        ),

        remark: [item.remark ?? ''],

        date: this.formBuilder.array(
          (item.date ?? []).map((d: string) => new FormControl(d))
        ),

        contain: this.formBuilder.array(
          (item.contain ?? []).map((c: any) =>
            this.formBuilder.group({
              text: [c.text ?? ''],
              checkbox: [!!c.checkbox],
              input: [!!c.input],
              link: [c.link ?? null],
              answer: [c.answer ?? ''],
              checked: [c.hasOwnProperty('checked') ? c.checked : null]
            })
          )
        )
      })
    );

    this.Form = this.formBuilder.group({
      referral_items: this.formBuilder.array(formGroups)
    });
  }

  get referralItems(): FormArray {
    return this.Form.get('referral_items') as FormArray;
  }
  //#endregion

  //#region 按鈕功能
  onSave() {
    const rawForm = this.Form.getRawValue();
    const CaseInfo = this.childCaseService.getChildCaseInfo()

    const formData = {
      ...rawForm,
      CaseID: CaseInfo.CaseID, // ✅ 加入 CaseID
      ReferralID: this.referralData.ReferralID ?? '',
    };

    this.childCaseService.updatereferralForm([formData]).subscribe({
      next: () => {
        this.sweetAlertService.showSuccess('轉介單儲存成功');
        this.dialogRef.close('refresh');
      },
      error: () => this.sweetAlertService.showError('轉介單儲存失敗')
    });
  }

  onClose(): void {
    this.dialogRef.close();
  }
  //#endregion

  //#region 欄位功能
  // Form2: any = this.formBuilder.group({
  //   ToothMemo: '',
  //   JaundiceMemo: '',
  //   SDMemo: '',
  //   SuspectedMemo: '',
  // });
  //#endregion

  //#region 取得資料
  async getReferralForm() {
    const data_import = {
      mode: this.data.mode
    };

    return new Promise((resolve, reject) => {
      this.childCaseService.getReferralForm(data_import).subscribe({
        next: (response: any) => {
          if (Array.isArray(response)) {
            resolve(response); // 直接回傳整個陣列
          } else {
            resolve([]); // 若不是陣列就回傳空陣列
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
