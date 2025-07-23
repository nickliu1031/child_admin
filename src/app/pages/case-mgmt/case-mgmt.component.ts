import { Component, Inject } from '@angular/core';
import { FormBuilder, FormArray, FormGroup } from '@angular/forms';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ChildCaseService } from './../../providers/services/child-case.service'
import { SweetAlertService } from './../../providers/services/sweetalert.service'

@Component({
  selector: 'app-case-mgmt',
  templateUrl: './case-mgmt.component.html',
  styleUrl: './case-mgmt.component.scss',
})
export class CaseMgmtComponent {

  Form: any;
  user_obj: any = {};
  mgmtData: any = null;

  constructor(
    private appInitializationService: AppInitializationService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private childCaseService: ChildCaseService,
    private dialogRef: MatDialogRef<CaseMgmtComponent>,
    private sweetAlertService: SweetAlertService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();

      if (this.data.mode === 'add') {
        // ➕ 新增：取得空白表單
        const mgmt: any = await this.getMgmtForm();
        this.mgmtData = mgmt[0];

      } else if (this.data.mode === 'edit') {
        // ✏️ 編輯：直接用傳入的資料
        this.mgmtData = this.data.FormItem;
      }

      // ✅ 這裡再建立表單
      this.initForm();

      // 帶入日期
      this.setMgmtDate();
    });
  }

  // 建立表單
  initForm() {
    if (!this.mgmtData?.mgmt_items) {
      console.error('mgmt_items 尚未初始化');
      return;
    }

    const formGroups = this.mgmtData.mgmt_items.map((item: any) => {
      const containArray = this.formBuilder.array(
        item.contain?.map((c: any) =>
          this.formBuilder.group({
            text: [c.text ?? ''],
            checkbox: [!!c.checkbox],
            input: [!!c.input],
            isremark: [!!c.isremark],
            isdate: [!!c.isdate],
            answer: [c.answer ?? ''],
            remark: [c.remark ?? ''],
            date: [c.date ?? ''],
            checked: [c.hasOwnProperty('checked') ? c.checked : false]
          })
        ) ?? []
      );

      return this.formBuilder.group({
        title: [item.title ?? ''],
        contain: containArray
      });
    });

    this.Form = this.formBuilder.group({
      mgmt_items: this.formBuilder.array(formGroups)
    });
  }

  get mgmt_items(): FormArray {
    return this.Form.get('mgmt_items') as FormArray;
  }

  async onSave() {
    const mgmtItems = this.mgmt_items.controls;

    // 1. 找出「管理方式」區塊
    const managementGroup = mgmtItems.find(
      g => g.get('title')?.value === '管理方式(可複選)'
    );

    if (managementGroup) {
      const contain = managementGroup.get('contain') as FormArray;
      const checkedItems = contain.controls.filter(c => c.get('checked')?.value);

      if (checkedItems.length === 0) {
        await this.sweetAlertService.showWarning('請至少勾選一項管理方式');
        return;
      }

      const otherItem = contain.controls.find(c =>
        c.get('text')?.value.includes('其他')
      );

      if (otherItem && otherItem.get('checked')?.value && !otherItem.get('answer')?.value.trim()) {
        await this.sweetAlertService.showWarning('請填寫「其他」的內容');
        return;
      }
    }

    // 2. 找出「管理日期」區塊
    const dateGroup = mgmtItems.find(
      g => g.get('title')?.value === '管理日期'
    );

    if (dateGroup) {
      const dateControl = dateGroup.get('contain') as FormArray;
      const dateItem = dateControl.controls.find(c => c.get('isdate')?.value);

      if (!dateItem || !dateItem.get('date')?.value) {
        await this.sweetAlertService.showWarning('請填寫管理日期');
        return;
      }
    }

    // ✅ 通過驗證，執行儲存邏輯
    const rawForm = this.Form.getRawValue();
    const CaseInfo = this.childCaseService.getChildCaseInfo()

    const formData = {
      ...rawForm,
      CaseID: CaseInfo.CaseID, // ✅ 加入 CaseID
      MgmtID: this.mgmtData.MgmtID ?? '',
    };

    this.childCaseService.updateMgmtForm([formData]).subscribe({
      next: () => {
        this.sweetAlertService.showSuccess('管理紀錄儲存成功');
        this.dialogRef.close('refresh');
      },
      error: () => this.sweetAlertService.showError('管理紀錄儲存失敗')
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

  setMgmtDate() {
    if (this.data.mode === 'add' && this.data.mgmtDate) {
      const mgmtItemsArray = this.Form.get('mgmt_items') as FormArray;

      const dateGroup = mgmtItemsArray.controls.find(
        group => group.get('title')?.value === '管理日期'
      ) as FormGroup;

      if (dateGroup) {
        const containArray = dateGroup.get('contain') as FormArray;
        const dateControl = containArray.controls.find(c => c.get('isdate')?.value);
        if (dateControl) {
          dateControl.get('date')?.setValue(this.data.mgmtDate);
        }
      }
    }
  }
  //#endregion

}
