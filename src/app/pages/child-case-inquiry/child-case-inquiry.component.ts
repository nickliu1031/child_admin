import { AppComponent } from './../../app.component';
import { ParentApplyService } from './../../providers/services/parent-apply.service';
import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ChildCaseService } from './../../providers/services/child-case.service'
import { SweetAlertService } from './../../providers/services/sweetalert.service'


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

  VISIT_DISTANCE_LIST = [];

  visitData: any = null;
  questions: any[] = [];
  check_question: any[] = [];

  //表單類別
  myForm!: FormGroup;
  today = new Date().toISOString().split('T')[0];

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

    // 取得空表單內容
    const visit: any = await this.get_visit_form();
    this.visitData = visit[0];

    // 將visitData分裝成2個Array
    this.questions = this.visitData.questions;
    this.check_question = this.visitData.check_items;


    // 先建立空的表單，避免畫面出錯
    this.myForm = this.initForm(this.visitData);

    // 等待共用資料載入（如下拉選單）
    await Promise.all([
      this.get_code_id('VISIT_DISTANCE')
    ]);

    // 如果有從 Dialog 傳來的資料就填入
    if (this.data) {
      this.myForm.patchValue(this.data);
    }
  }

  async get_visit_form() {

    const data_import = {
      mode: this.data.mode
    };

    return new Promise((resolve, reject) => {
      this.childCaseService.getVisitList(data_import).subscribe({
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

  private initForm(data: any): FormGroup {
    // 建立勾選欄位區塊（從後端 check_items）
    const viewObjControl: { [key: string]: FormGroup } = data.check_items.reduce((acc: any, item: any) => {
      acc[item.key] = this.fb.group({
        checked: [item.checked],
        remarks: [item.remarks]
      });
      return acc;
    }, {});

    // 建立問答區塊欄位（從後端 questions）
    const questionAnswersControls: { [key: string]: any } = {
      // ✅ 改這裡：從 remarkInfo.answer 初始化
      remarks: [data.remarkInfo?.answer ?? '']
    };

    data.questions.forEach((q: any, i: number) => {
      questionAnswersControls['question_' + i] = [q.answer ?? ''];
    });

    // 回傳整體表單
    return this.fb.group({
      CaseID: [''],
      ChildIdno: [''],
      KidsName: [''],
      BirthDay: [''],
      VisitDate: [''],
      VisitDistance: [''],
      note: [''],
      view_object: this.fb.group(viewObjControl),
      questionAnswers: this.fb.group(questionAnswersControls)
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
  //#endregion

  //#region 影印按鈕  改成儲存按鈕
  onSave(): void {
    const rawForm = this.myForm.getRawValue();
    const CaseInfo = this.childCaseService.getChildCaseInfo()

    const formData = {
      CaseID: CaseInfo.CaseID,
      ChildIdno: rawForm.ChildIdno,
      KidsName: rawForm.KidsName,
      BirthDay: rawForm.BirthDay,
      VisitDate: rawForm.VisitDate,
      VisitDistance: rawForm.VisitDistance,
      note: rawForm.note,

      templateId: this.visitData.templateId,
      title: this.visitData.title,
      questions: this.questions.map((q, i) => ({
        ...q,
        answer: rawForm.questionAnswers['question_' + i]
      })),
      remarkInfo: {
        title: this.visitData.remarkInfo?.title ?? '請填寫勾選不適用題項的原因',
        answer: rawForm.questionAnswers.remarks
      },
      check_items: Object.entries(rawForm.view_object).map(([key, val]: any) => ({
        key,
        label: this.check_question.find(c => c.key === key)?.label ?? '',
        checked: val.checked,
        remarks: val.remarks
      }))
    };

    this.childCaseService.updateVisitForm([formData]).subscribe({
      next: () => {
        this.sweetAlertService.showSuccess('資料儲存成功');
        this.dialogRef.close(); // ✅ 儲存成功後關閉 dialog
      },
      error: () => this.sweetAlertService.showError('資料儲存失敗')
    });
  }

  onClose(): void {
    this.dialogRef.close();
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

  url_to_page(path: string) {
    this.router.navigate([path]);
  }
}
