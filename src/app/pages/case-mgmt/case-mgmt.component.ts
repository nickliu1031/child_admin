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
      // this.referralData = this.data.FormItem;
    }

    // 套用欄位邏輯
    // this.form_change();

    // 初始化表單
    // this.form_item_init();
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
    ManagementDate: [{ value: null, disabled: false }, Validators.required],
    ManagementMethod: [{ value: null, disabled: false }, Validators.required],
    OtherDescription: [{ value: null, disabled: false }],
    Remarks: [{ value: null, disabled: false }]
  });

  onCheckboxChange(event: any) {
    const value = event.target.value;
    if (event.target.checked) {
      if (!this.selectedValues.includes(value)) {
        this.selectedValues.push(value);
      }
    } else {
      this.selectedValues = this.selectedValues.filter(v => v !== value);
    }
    // 存成字串
    this.Form.get('ManagementMethod').setValue(this.selectedValues.join(','));
  }
  //#endregion

  //#region 按鈕功能
  async onSave(): Promise<void> {

    const formValue = this.Form.getRawValue();
    const MgmtMethod = this.Form.get('ManagementMethod')?.value;
    const MgmtDate = this.Form.get('ManagementDate')?.value;

    let errorMsg = "";

    // 管理方式檢查
    if (!MgmtMethod) {
      errorMsg += "請至少勾選一項管理方式<br>";
    }

    // 日期檢查
    if (!MgmtDate) {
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
    if (this.ori_data) {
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

  //#region 取得資料
  async getMgmtForm() {
    const data_import = {
      mode: this.data.mode
    };

    return new Promise((resolve, reject) => {
      this.childCaseService.getMgmtForm(data_import).subscribe({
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




  // async onSave() {
  //   const mgmtItems = this.mgmt_items.controls;

  //   // 1. 找出「管理方式」區塊
  //   const managementGroup = mgmtItems.find(
  //     g => g.get('title')?.value === '管理方式(可複選)'
  //   );

  //   if (managementGroup) {
  //     const contain = managementGroup.get('contain') as FormArray;
  //     const checkedItems = contain.controls.filter(c => c.get('checked')?.value);

  //     if (checkedItems.length === 0) {
  //       await this.sweetAlertService.showWarning('請至少勾選一項管理方式');
  //       return;
  //     }

  //     const otherItem = contain.controls.find(c =>
  //       c.get('text')?.value.includes('其他')
  //     );

  //     if (otherItem && otherItem.get('checked')?.value && !otherItem.get('answer')?.value.trim()) {
  //       await this.sweetAlertService.showWarning('請填寫「其他」的內容');
  //       return;
  //     }
  //   }

  //   // 2. 找出「管理日期」區塊
  //   const dateGroup = mgmtItems.find(
  //     g => g.get('title')?.value === '管理日期'
  //   );

  //   if (dateGroup) {
  //     const dateControl = dateGroup.get('contain') as FormArray;
  //     const dateItem = dateControl.controls.find(c => c.get('isdate')?.value);

  //     if (!dateItem || !dateItem.get('date')?.value) {
  //       await this.sweetAlertService.showWarning('請填寫管理日期');
  //       return;
  //     }
  //   }

  //   // ✅ 通過驗證，執行儲存邏輯
  //   const rawForm = this.Form.getRawValue();
  //   const CaseInfo = this.childCaseService.getChildCaseInfo()

  //   const formData = {
  //     ...rawForm,
  //     CaseID: CaseInfo.CaseID, // ✅ 加入 CaseID
  //     MgmtID: this.mgmtData.MgmtID ?? '',
  //   };

  //   this.childCaseService.updateMgmtForm([formData]).subscribe({
  //     next: () => {
  //       this.sweetAlertService.showSuccess('管理紀錄儲存成功');
  //       this.dialogRef.close('refresh');
  //     },
  //     error: () => this.sweetAlertService.showError('管理紀錄儲存失敗')
  //   });
  // }



  //#endregion

}
