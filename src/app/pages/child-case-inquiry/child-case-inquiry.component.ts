import { Component, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ChildCaseService } from './../../providers/services/child-case.service'
import { SweetAlertService } from './../../providers/services/sweetalert.service'
import { Validators } from '@angular/forms';
import dayjs from 'dayjs';

interface FlatQuestion {
  category: string;
  subject: string;
  images: string[];
  code: string;
}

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

  visitquest: any;
  visitData: any = null;
  flatQuestions: any;

  HC_Answer: any;
  QM_Answer: any;


  //表單類別
  Form!: FormGroup;
  today = new Date().toISOString().split('T')[0];
  form: any;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private commonApiService: CommonApiService,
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
      // 帶入題目
      this.visitquest = await this.get_visit_question();
      this.flatQuestions = this.getFlatQuestions(this.visitquest);
      this.Form = this.initForm(this.flatQuestions);

    } else if (this.data.mode === 'edit') {
      // 帶入題目
      this.visitquest = await this.get_visit_question();
      this.flatQuestions = this.getFlatQuestions(this.visitquest);
      this.Form = this.initForm(this.flatQuestions);

      // 取得答案]
      this.visitData = await this.get_visit_answer(this.data.FormItem);
    }

    // 取得下拉選單等共用資料
    await Promise.all([
      this.get_code_id('VISIT_DISTANCE')
    ]);

    // 填入共用個案資料
    if (this.CaseInfo) {
      this.Form.patchValue(this.CaseInfo);
    }

    if (this.data.mode === 'edit') {
      const { Answer, ...QMAnswer } = this.visitData.QM_Answer;

      this.QM_Answer = QMAnswer;
      this.HC_Answer = this.visitData.HC_Answer;
      const pureAnswers = this.toPureAnswers(this.visitData.QM_Answer.Answer);

      pureAnswers['NotApplicableText'] = this.QM_Answer.NotApplicableText;

      this.Form.patchValue(this.QM_Answer);
      this.Form.patchValue(this.HC_Answer);
      // 塞進 questionAnswers 子表單
      this.Form.get('questionAnswers')?.patchValue(pureAnswers);

    } else if (this.data.mode === 'add') {
      this.Form.get('VisitDate')?.setValue(this.data.VisitDate);
      this.Form.get('Distance')?.setValue('1');
    }

    // 訂閱表單變化
    this.form_change();
  }

  // 欄位訂閱
  form_change() {
    if (this.visitquest) {
      this.Form.get('VisitTitle')?.setValue(this.visitquest.Title);
    }
  }

  //#region 取得資料
  // 取得訪視表單
  async get_visit_question() {
    const BirthDay = this.data.BirthDay;
    const VisitDate = this.data.VisitDate;
    let VisitTypes: any;

    if (BirthDay && VisitDate) {
      VisitTypes = this.getVisitTypes(
        BirthDay,
        VisitDate
      );
    }

    return new Promise((resolve, reject) => {
      this.childCaseService.getVisitQuestion({ Types: VisitTypes }).subscribe({
        next: (response: any) => {
          if (response) {
            resolve(response); // 直接回傳整個陣列
          } else {
            resolve({}); // 若不是陣列就回傳空陣列
          }
        },
        error: (error: any) => {
          reject(error);
        }
      });
    });
  }

  async get_visit_answer(item: any) {
    if (!item.QMID && !item.HCID) {
      return [];
    }

    return new Promise((resolve, reject) => {
      this.childCaseService.getVisitAnswer({ QMID: item.QMID, HCID: item.HCID }).subscribe({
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

  // 載入訪視表單
  private initForm(flatQuestions: FlatQuestion[]): FormGroup {
    if (!Array.isArray(flatQuestions)) {
      flatQuestions = [];
    }

    // 問題群組
    const questionControls: { [key: string]: any } = {};
    flatQuestions.forEach(q => {
      // 假設每個 q 都有獨一無二的 code
      questionControls[q.code] = [''];
    });
    questionControls['NotApplicableText'] = [''];

    // 其他欄位
    return this.fb.group({
      questionAnswers: this.fb.group(questionControls),
      // 其他欄位...
      VisitTitle: [''],
      ChildIdno: [''],
      KidsName: [''],
      BirthDay: [''],
      VisitDate: ['', Validators.required],
      Distance: ['', Validators.required],
      DistanceMemo: [''],
      Development: [false],
      DevelopmentTxt: [''],
      Nutrition: [false],
      NutritionTxt: [''],
      Behavior: [false],
      BehaviorTxt: [''],
      ParentChild: [false],
      ParentChildTxt: [''],
      Safety: [false],
      SafetyTxt: [''],
      Method: ['']
    });
  }

  getFlatQuestions(data: any): FlatQuestion[] {
    const result: FlatQuestion[] = [];
    if (!data?.questions) return result;

    data.questions.forEach((group: any) => {
      group.Cell_List.forEach((cell: any) => {
        const images = cell.ImgBox
          ? cell.ImgBox.split(':,:')
            .filter((img: string) => !!img)
            .map((img: string) => `./assets/images/QualifiedMark/${img}`)
          : [];
        result.push({
          category: group.QuestionCategory?.Category || '',
          subject: cell.Subject || '',
          images: images,
          code: cell.Code
        });
      });
    });

    return result;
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
  getVisitTypes(birthDay: string, visitDate: string): string {
    const birth = dayjs(birthDay);
    const visit = dayjs(visitDate);
    const diffMonth = visit.diff(birth, 'month', true);

    if (diffMonth >= 0 && diffMonth < 4) {
      return 'Visit01';
    } else if (diffMonth >= 4 && diffMonth < 18) {
      return 'Visit02';
    } else {
      return 'Visit03';
    }
  }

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

  //#region 資料處理
  toPureAnswers(answerArray: any[]): Record<string, string> {
    const pureAnswers: Record<string, string> = {};

    answerArray.forEach(item => {
      if (item.Uncertain === "True") {
        pureAnswers[item.QuestionCode] = "NA";
      } else {
        pureAnswers[item.QuestionCode] = item.Option || ""; // 若 Option 為空值就回傳空字串
      }
    });

    return pureAnswers;
  }

  toAnswerArray(pureAnswers: Record<string, string>) {
    return Object.entries(pureAnswers).map(([key, value]) => {
      if (value === "NA") {
        return {
          QuestionCode: key,
          Option: "",
          IsOpenObjectCell: "",
          Uncertain: "True"
        };
      } else {
        return {
          QuestionCode: key,
          Option: value,
          IsOpenObjectCell: "",
          Uncertain: "null"
        };
      }
    });
  }
  //#endregion

  //#region 按鈕功能
  onSave(): void {
    if (!this.requiredCheck()) return;

    const formValue = this.Form.getRawValue();

    // 取得原始資料
    const { questionAnswers, ...rest } = formValue;

    // 將 NotApplicableText 取出，剩下的題目單獨存到新變數
    const { NotApplicableText, ...pureAnswers } = questionAnswers;

    // 答案格式整理
    const Answer = this.toAnswerArray(pureAnswers);

    // 表 QuestionMatch 的資料
    let questionMatch = {
      ID: this.QM_Answer?.ID ?? null,
      UserID: this.CaseInfo.CaseID,
      QID: this.visitquest.ID,
      Answer: JSON.stringify(Answer),
      CreateDate: new Date(),
      IsLock: null,
      VisitDate: formValue.VisitDate,
      QTypes: this.visitquest.Types,
      NotApplicableText: NotApplicableText,
      Distance: formValue.Distance,
      DistanceMemo: formValue.DistanceMemo
    }

    // 表 HomeCare 的資料
    let homeCare = {
      ID: this.HC_Answer?.ID ?? null,
      PrincipalID: this.CaseInfo.CaseID,
      Method: formValue.Method,
      ExcuteDate: formValue.VisitDate,
      CreateDate: new Date(),
      QID: this.visitquest.ID,
      MID: this.CaseInfo.MID,
      Development: formValue.Development,
      DevelopmentTxt: formValue.DevelopmentTxt,
      Nutrition: formValue.Nutrition,
      NutritionTxt: formValue.NutritionTxt,
      Behavior: formValue.Behavior,
      BehaviorTxt: formValue.BehaviorTxt,
      ParentChild: formValue.ParentChild,
      ParentChildTxt: formValue.ParentChildTxt,
      Safety: formValue.Safety,
      SafetyTxt: formValue.SafetyTxt
    }

    if (!homeCare.ID) {
      delete homeCare.ID;
    }

    if (!questionMatch.ID) {
      delete questionMatch.ID;
    }

    const data_import = {
      questionMatch,
      homeCare
    }

    this.childCaseService.updateVisitForm(data_import).subscribe({
      next: (res) => {
        if (res.success) {
          this.sweetAlertService.showSuccess('訪視表儲存成功');
          this.dialogRef.close('refresh');
        } else {
          this.sweetAlertService.showError('訪視表儲存失敗');
        }
      },
      error: () => this.sweetAlertService.showError('訪視表儲存失敗')
    });
  }

  onClose(): void {
    this.dialogRef.close();
  }

  // 檢查必填欄位
  requiredCheck(): boolean {
    this.Form.markAllAsTouched();

    // ✅ 基本欄位驗證
    if (this.Form.invalid) {
      this.sweetAlertService.showWarning('請填寫所有必填欄位');
      return false;
    }

    // ✅ 條件一：選 na 時要填 remarks
    const questionGroup = this.Form.get('questionAnswers') as FormGroup;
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
    const checkGroup = this.Form.get('view_object') as FormGroup;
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
    // this.Form.reset(); // 這樣所有欄位都會清空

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
