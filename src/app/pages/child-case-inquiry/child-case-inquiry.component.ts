import { ParentApplyService } from './../../providers/services/parent-apply.service';
import { Component, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ChildCaseService } from './../../providers/services/child-case.service'
import { SweetAlertService } from './../../providers/services/sweetalert.service'
import { Validators } from '@angular/forms';
import dayjs from 'dayjs';


@Component({
  selector: 'app-child-case-inquiry',
  templateUrl: './child-case-inquiry.component.html',
  styleUrl: './child-case-inquiry.component.scss',

})
export class ChildCaseInquiryComponent {
  start = true;
  tabs = '1';
  selectedTab = '';
  mode: string = '';
  CaseInfo: any;

  VISIT_DISTANCE_LIST = [];

  visitData: any = null;
  questions: any[] = [];
  check_question: any[] = [];

  //表單類別
  myForm!: FormGroup;
  today = new Date().toISOString().split('T')[0];
  form: any;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private commonApiService: CommonApiService,
    private parentApplyService: ParentApplyService,
    private childCaseService: ChildCaseService,
    private sweetAlertService: SweetAlertService,
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ChildCaseInquiryComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  async ngOnInit() {
    this.start = true;
    this.CaseInfo = this.childCaseService.getChildCaseInfo();

    if (this.data.mode === 'add') {
      // ➕ 新增：取得空白表單
      const visit: any = await this.get_visit_form();
      this.visitData = visit[0];
    } else if (this.data.mode === 'edit') {
      // ✏️ 編輯：直接用傳入的資料
      this.visitData = this.data.visitFormItem;
    }

    // 建立表單
    this.myForm = this.initForm(this.visitData);

    // 取得下拉選單等共用資料
    await Promise.all([
      this.get_code_id('VISIT_DISTANCE')
    ]);

    // 填入共用個案資料
    if (this.CaseInfo) {
      this.myForm.patchValue(this.CaseInfo);
    }

    if (this.data.mode === 'edit') {
      this.myForm.patchValue(this.visitData);
    } else if (this.data.mode === 'add') {
      this.myForm.get('VisitDate')?.setValue(this.data.VisitDate);
      this.myForm.get('VisitDistance')?.setValue('1');
    }

    // 訂閱表單變化
    this.form_change();
  }

  // 欄位訂閱
  form_change() {
    // ✅ 根據出生與訪視日，自動更新標題
    const title = this.getVisitTitle(
      this.myForm.get('BirthDay')?.value,
      this.myForm.get('VisitDate')?.value
    );
    this.myForm.get('VisitTitle')?.setValue(title);
  }

  //#region 取得資料
  // 取得訪視表單
  async get_visit_form() {

    const data_import = {
      mode: this.data.mode
    };

    return new Promise((resolve, reject) => {
      this.childCaseService.getVisitForm(data_import).subscribe({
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

  // 載入訪視表單
  private initForm(data: any): FormGroup {
    // ✅ 問題問答區：根據 required 加上 Validators.required
    const questionControls: { [key: string]: any } = {};
    data.questions.forEach((q: any, i: number) => {
      questionControls['question_' + i] = [q.answer ?? '', q.required ? Validators.required : []];
    });
    questionControls['remarks'] = [data.remarkInfo?.answer ?? ''];

    // ✅ 勾選區（check_items）
    const viewObjControl: { [key: string]: FormGroup } = data.check_items.reduce((acc: any, item: any) => {
      acc[item.key] = this.fb.group({
        checked: [item.checked],
        remarks: [item.remarks]
      });
      return acc;
    }, {});

    return this.fb.group({
      CaseID: [''],
      VisitTitle: [''],
      ChildIdno: [''],
      KidsName: [''],
      BirthDay: [''],
      VisitDate: ['', Validators.required],
      VisitDistance: ['', Validators.required],
      note: [''],

      // 問答區
      questionAnswers: this.fb.group(questionControls),

      // 勾選項目區
      view_object: this.fb.group(viewObjControl)
    });
  }

  get_code_id(code_id: string) {
    const data_import = {
      CODE_ID: code_id,
    };

    return new Promise((resolve) => {
      this.commonApiService.get_code_id(data_import).subscribe(
        (response: any) => {
          const list = response.map((option: any) => {
            return {
              'name': option.codeDtlDesc,
              'value': option.codeNo,
              'sub': option.codeValue
            }
          });
          if (code_id === 'VISIT_DISTANCE') {
            this.VISIT_DISTANCE_LIST = list;
          }
          resolve('');
        },
        (error) => {
          resolve('');
          console.error('查詢失敗:', error);
        }
      );
    });
  }

  // 取得訪視單名稱
  getVisitTitle(birthDay: string, visitDate: string): string {
    const birth = dayjs(birthDay);
    const visit = dayjs(visitDate);
    const diffMonth = visit.diff(birth, 'month', true);

    if (diffMonth >= 0 && diffMonth < 4) {
      return '新增幼兒安全健康諮詢/訪視表(第1次:0~4個月)';
    } else if (diffMonth >= 4 && diffMonth < 18) {
      return '新增幼兒安全健康諮詢/訪視表(第2次:4~18個月)';
    } else if (diffMonth >= 18 && diffMonth < 36) {
      return '新增幼兒安全健康諮詢/訪視表(第3次:1.5~3歲)';
    } else {
      return '其他年齡訪視表';
    }
  }
  //#endregion

  //#region 按鈕功能
  onSave(): void {
    if (!this.requiredCheck()) return;

    const rawForm = this.myForm.getRawValue();
    const CaseInfo = this.childCaseService.getChildCaseInfo()

    const formData = {
      CaseID: CaseInfo.CaseID,
      VisitID: this.visitData.VisitID,
      VisitTitle: rawForm.VisitTitle,
      ChildIdno: rawForm.ChildIdno,
      KidsName: rawForm.KidsName,
      BirthDay: rawForm.BirthDay,
      VisitDate: rawForm.VisitDate,
      VisitDistance: rawForm.VisitDistance,
      note: rawForm.note,

      templateId: this.visitData.templateId,
      title: this.visitData.title,
      questions: this.visitData.questions.map((q: any, i: string) => ({
        ...q,
        answer: rawForm.questionAnswers['question_' + i] ?? ''
      })),
      remarkInfo: {
        title: this.visitData.remarkInfo?.title ?? '請填寫勾選不適用題項的原因',
        answer: rawForm.questionAnswers.remarks ?? ''
      },
      check_items: this.visitData.check_items.map((q: any) => ({
        key: q.key,
        label: q.label,
        checked: rawForm.view_object?.[q.key]?.checked ?? false,
        remarks: rawForm.view_object?.[q.key]?.remarks ?? ''
      }))
    };

    this.childCaseService.updateVisitForm([formData]).subscribe({
      next: () => {
        this.sweetAlertService.showSuccess('訪視表儲存成功');
        // this.dialogRef.close(); // ✅ 儲存成功後關閉 dialog
        this.dialogRef.close('refresh');
      },
      error: () => this.sweetAlertService.showError('訪視表儲存失敗')
    });
  }

  onClose(): void {
    this.dialogRef.close();
  }

  // 檢查必填欄位
  requiredCheck(): boolean {
    this.myForm.markAllAsTouched();

    // ✅ 基本欄位驗證
    if (this.myForm.invalid) {
      this.sweetAlertService.showWarning('請填寫所有必填欄位');
      return false;
    }

    // ✅ 條件一：選 na 時要填 remarks
    const questionGroup = this.myForm.get('questionAnswers') as FormGroup;
    const questionValues = questionGroup?.value ?? {};
    const hasNA = Object.entries(questionValues).some(([key, value]) =>
      key.startsWith('question_') && value === 'na'
    );
    const remarks = questionValues['remarks']?.trim();

    if (hasNA && !remarks) {
      this.sweetAlertService.showWarning('請填寫「不適用」的說明');
      return false;
    }

    // ✅ 條件二：check_items 勾選時要填備註
    const checkGroup = this.myForm.get('view_object') as FormGroup;
    const checkValues = checkGroup?.value ?? {};

    const missingRemarks = Object.entries(checkValues).some(([key, val]: any) => {
      return val.checked === true && (!val.remarks || val.remarks.trim() === '');
    });

    if (missingRemarks) {
      this.sweetAlertService.showWarning('請填寫勾選項目的備註說明');
      return false;
    }

    return true;
  }

  printBlankForm() {
    // 1. 清空所有填寫欄位（只保留題目與表頭）
    this.myForm.reset(); // 這樣所有欄位都會清空

    // 2. 呼叫瀏覽器列印
    setTimeout(() => {
      window.print();
    }, 0);
  }
  //#endregion

  //#region 分頁按鈕
  switch_to_tab2() {
    this.tabs = '2';
    this.navigateToHospAccount();
  }

  navigateToHospAccount() {
    // 使用絕對路徑或確保有正確的導航路徑
    this.router.navigate(['/child-case-inquiry'], {
      relativeTo: this.route,
      // 可以嘗試添加額外的導航選項
      skipLocationChange: false
    });
  }
  //#endregion


}
