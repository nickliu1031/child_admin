import { Component, Inject } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, Validators } from '@angular/forms';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ChildCaseService } from './../../providers/services/child-case.service'
import { SweetAlertService } from './../../providers/services/sweetalert.service'
// import { ArrayRequired } from '../../providers/services/verification.service';

@Component({
  selector: 'app-case-mgmt',
  templateUrl: './case-mgmt.component.html',
  styleUrl: './case-mgmt.component.scss',
})
export class CaseMgmtComponent {

  start = true;
  user_obj: any = {};
  mgmtData: any = null;
  CaseInfo: any;
  ori_data: any;
  ori_data_save: any;
  selectedValues: string[] = [];


  constructor(
    private appInitializationService: AppInitializationService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private childCaseService: ChildCaseService,
    private dialogRef: MatDialogRef<CaseMgmtComponent>,
    private sweetAlertService: SweetAlertService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  //#region 初始化
  ngOnInit(): void {
    this.start = true;
    this.CaseInfo = this.childCaseService.getChildCaseInfo();

    // 初始化登入用戶資料
    this.user_obj = this.authService.get_usr_obj();

    // 帶入記錄日期
    this.setMgmtDate()

    // 取得幼兒基本資料
    if (this.data.mode === 'edit') {
      this.ori_data = this.data.FormItem;
      this.ori_data_save = { ...this.ori_data };
    }

    // 套用欄位邏輯
    // this.form_change();

    // 初始化表單
    this.form_item_init();
  }

  async form_item_init() {
    if (!this.ori_data) return;

    const data = this.ori_data;
    const formattedDate = new Date(data.ManagementDate).toISOString().slice(0, 10);
    const methodArray = data.ManagementMethod ? data.ManagementMethod.split(',') : [];

    this.Form.patchValue({
      Type1: methodArray.includes('1'),
      Type2: methodArray.includes('2'),
      Type3: methodArray.includes('3'),
      Type4: methodArray.includes('4'),
      Type0: methodArray.includes('0'),
      ManagementDate: formattedDate,
      OtherDescription: data.OtherDescription,
      Remarks: data.Remarks
    });
  }

  setMgmtDate() {
    if (this.data.mode === 'add' && this.data.ManagementDate) {
      this.Form.get('ManagementDate').setValue(this.data.ManagementDate)
      this.Form.get('ManagementDate').updateValueAndValidity();
    }
  }
  //#endregion

  //#region 欄位功能
  Form: any = this.formBuilder.group({
    Type1: [{ value: null, disabled: false }],
    Type2: [{ value: null, disabled: false }],
    Type3: [{ value: null, disabled: false }],
    Type4: [{ value: null, disabled: false }],
    Type0: [{ value: null, disabled: false }],
    ManagementDate: [{ value: null, disabled: false }, Validators.required],
    ManagementMethod: [{ value: null, disabled: false }, Validators.required],
    OtherDescription: [{ value: null, disabled: false }],
    Remarks: [{ value: null, disabled: false }]
  });
  //#endregion

  //#region 按鈕功能
  async onSave(): Promise<void> {

    const formValue = this.Form.getRawValue();

    // 整合勾選的管理方式
    const methodArray = [];
    if (formValue.Type1) methodArray.push('1');
    if (formValue.Type2) methodArray.push('2');
    if (formValue.Type3) methodArray.push('3');
    if (formValue.Type4) methodArray.push('4');
    if (formValue.Type0) methodArray.push('0');
    // 整合成字串
    formValue.ManagementMethod = methodArray.join(',');

    // 移除不要傳到後端的 checkbox 欄位
    delete formValue.Type1;
    delete formValue.Type2;
    delete formValue.Type3;
    delete formValue.Type4;
    delete formValue.Type0;

    let errorMsg = "";

    // 管理方式檢查
    if (methodArray.length === 0) {
      errorMsg += "請至少勾選一項管理方式<br>";
    }

    // 日期檢查
    if (!formValue.ManagementDate) {
      errorMsg += "管理日期為必填<br>";
    }

    if (errorMsg) {
      await this.sweetAlertService.showError(errorMsg.trim());
      return;
    }

    let data_import = {
      ...formValue,
      FormsHeadID: this.CaseInfo.CaseID,
      OwnerID: this.CaseInfo.OwnerID,
      MID: this.CaseInfo.MID
    };

    if (this.data.mode === 'add') {
      data_import = {
        ...data_import,
        CreateUserID: this.user_obj.account_id,
        CreateDate: new Date()
      };
    } else {
      data_import = {
        ...data_import,
        ModifyUserID: this.user_obj.account_id,
        ModifyDate: new Date()
      };
    }

    // 如果是編輯模式就帶入CRID
    if (this.data.mode === 'edit' && this.ori_data) {
      data_import.CRID = this.ori_data.CRID;
    }

    this.childCaseService.updateMgmtForm(data_import).subscribe({
      next: async (response: any) => {
        if (response) {
          this.sweetAlertService.showSuccess('個案管理紀錄表儲存成功');

          this.dialogRef.close('refresh');
        } else {
          this.sweetAlertService.showError('個案管理紀錄表儲存失敗');
        }
      },
      error: () => this.sweetAlertService.showError('通個案管理紀錄表儲存失敗')
    });
  }

  onClose(): void {
    this.dialogRef.close();
  }
  //#endregion
}
