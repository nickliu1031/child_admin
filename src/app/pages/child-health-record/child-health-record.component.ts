import { Component, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ChildCaseService } from './../../providers/services/child-case.service'
import { SweetAlertService } from './../../providers/services/sweetalert.service'
import { Validators } from '@angular/forms';
import dayjs from 'dayjs';
import { CommonService } from '../../providers/services/common.service'
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-child-health-record',
  templateUrl: './child-health-record.component.html',
  styleUrl: './child-health-record.component.scss',

})
export class ChildHealthRecordComponent {
  start = true;
  tabs = '1';
  selectedTab = '';
  mode: string = '';
  CaseInfo: any;
  VISIT_DISTANCE_LIST = [];
  ori_data: any;


  Form!: FormGroup;

  Questionslength: number = 0;
  QuestionData: any;
  QuestionList: any = [];
  QuestionTitle = '';
  FormTitle = '';

  //表單類別
  // Form!: FormGroup;
  today = new Date().toISOString().split('T')[0];
  // form: any;

  Questions = [
    {
      code: "1",
      text: "清醒時俯臥，是否能將頭稍微抬離床面",
      highlight: ["清醒時"]
    },
    {
      code: "2",
      text: "出現巨大聲音時，是否會驚嚇得手腳伸開或哭出來?",
      highlight: []
    },
    {
      code: "3",
      text: "用手電筒照射寶寶的眼睛，他是否會眨眼?",
      highlight: []
    },
    {
      code: "4",
      text: "在手邊搖動鈴鐺或其他會發出聲音的東西，事法會有反應(眨眼、驚嚇、忽然安靜下來、稍微轉頭等)?",
      highlight: ["俯臥時"]
    },
    {
      code: "5",
      text: "用手電筒照射眼睛，是法有角膜(黑眼球部分)混濁或白瞳孔嗎?",
      highlight: ["用手電筒照射眼睛，是法有角膜(黑眼球部分)混濁或白瞳孔嗎?"]
    }
  ]

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private commonApiService: CommonApiService,
    private childCaseService: ChildCaseService,
    private sweetAlertService: SweetAlertService,
    private fb: FormBuilder,
    private commonService: CommonService,
    private sanitizer: DomSanitizer,
    private dialogRef: MatDialogRef<ChildHealthRecordComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  //#region 初始化
  async ngOnInit() {
    this.start = true;
    this.CaseInfo = this.childCaseService.getChildCaseInfo();

    // 取得資料
    this.ori_data = this.data.HealthData;
    this.QuestionData = await this.getHealthQuestion();

    if (this.QuestionData) {
      this.questionSelect(this.QuestionData);
      this.FormTitle = this.QuestionData.Title;
      this.QuestionTitle = this.getQuestionTitle();
      this.Questionslength = 2 + this.QuestionList.length;

      // 題目資料有了再建立表單
      this.createForm();

      this.GrowConversion();
      this.BodyConversion();

      // 帶入資料
      this.Form.patchValue(this.ori_data, { emitEvent: false });
      const Age = this.commonService.getAgeString(this.ori_data.Birthday)
      this.Form.get('Age')?.setValue(Age);

    }
    console.log(this.ori_data)
    console.log(this.QuestionData)
  }
  //#endregion

  //#region 欄位功能
  createForm() {
    const group: any = {
      FuncDate: new FormControl({ value: '', disabled: false }),
      Name: new FormControl({ value: '', disabled: false }),
      PersonalID: new FormControl({ value: '', disabled: false }),
      Phone1: new FormControl({ value: '', disabled: false }),
      Birthday: new FormControl({ value: '', disabled: false }),
      Age: new FormControl({ value: '', disabled: false }),
      PrematureYear: new FormControl({ value: '', disabled: false }),
      PrematureMonth: new FormControl({ value: '', disabled: false }),
      PrematureDate: new FormControl({ value: '', disabled: false }),
      Sex: new FormControl({ value: '', disabled: false }),
      Address: new FormControl({ value: '', disabled: false }),
      Height: new FormControl({ value: '', disabled: false }),
      HeightPercent: new FormControl({ value: '', disabled: false }),
      Weight: new FormControl({ value: '', disabled: false }),
      WeightPercent: new FormControl({ value: '', disabled: false }),
      Head: new FormControl({ value: '', disabled: false }),
      HeadPercent: new FormControl({ value: '', disabled: false }),
      HealthResult: new FormControl({ value: '', disabled: false }),
      GrowResult: new FormControl({ value: '', disabled: false }),
      BodyResult: new FormControl({ value: '', disabled: false }),
      DevelopResult: new FormControl({ value: '', disabled: false }),
      GrowType1: new FormControl({ value: null, disabled: false }),
      GrowType2: new FormControl({ value: null, disabled: false }),
      GrowType3: new FormControl({ value: null, disabled: false }),
      GrowReason: new FormControl({ value: '', disabled: false }),
      BodyType0: new FormControl({ value: null, disabled: false }),
      BodyType1: new FormControl({ value: null, disabled: false }),
      BodyType2: new FormControl({ value: null, disabled: false }),
      BodyType3: new FormControl({ value: null, disabled: false }),
      BobyReason: new FormControl({ value: '', disabled: false }),
      BodyGeneralReason: new FormControl({ value: '', disabled: false }),
      Question7: new FormControl({ value: null, disabled: false }),
      Question8: new FormControl({ value: null, disabled: false }),
      Question9: new FormControl({ value: null, disabled: false }),
      Question10: new FormControl({ value: null, disabled: false }),
      Question11: new FormControl({ value: null, disabled: false }),
      ICCode: new FormControl({ value: null, disabled: false }),
      HospitalID: new FormControl({ value: null, disabled: false }),

      Questions: new FormControl({ value: this.QuestionList, disabled: false }),
    };

    // 動態根據題目數量建立 Col1 ~ ColN
    this.QuestionList.forEach((item: any, index: number) => {
      group['Col' + (index + 1)] = new FormControl(null);
    });

    this.Form = new FormGroup(group);


  }
  //#endregion

  //#region 取得資料
  // 取得題目
  async getHealthQuestion() {
    const ICCode = this.ori_data.ICCode

    return new Promise((resolve, reject) => {
      this.childCaseService.getHealthQuestion({ ICCode: ICCode }).subscribe({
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
  //#endregion

  //#region 資料處理
  // 取得訪視單名稱
  getQuestionTitle(): string {
    const ICCode = this.ori_data.ICCode;
    const BirthDay = this.ori_data.Birthday;
    const FuncDate = this.ori_data.FuncDate;

    // 不是第3次就不執行
    if (ICCode !== 'IC73') return '';
    // 沒有生日或就診日不執行
    if (!BirthDay || !FuncDate) return '';

    const [birthYear, birthMonth, birthDay] = BirthDay.split('-').map(Number);
    const [funcYear, funcMonth, funcDay] = FuncDate.split('-').map(Number);
    const birthDate = new Date(birthYear, birthMonth - 1, birthDay);
    const funcDate = new Date(funcYear, funcMonth - 1, funcDay);

    // 計算就診當日已滿月齡
    let months =
      (funcDate.getFullYear() - birthDate.getFullYear()) * 12 +
      (funcDate.getMonth() - birthDate.getMonth());
    if (funcDate.getDate() < birthDate.getDate()) {
      months -= 1;
    }

    if (months >= 4 && months <= 5) {
      return '4-5個月';
    } else if (months >= 6 && months <= 8) {
      return '6-8個月';
    } else if (months >= 9 && months <= 10) {
      return '9-10個月';
    } else {
      return '';
    }
  }

  // 題目重點紅字
  highlightText(text: string, highlights: string[]): SafeHtml {
    if (!highlights || highlights.length === 0) return text;
    let result = text;
    highlights.forEach(word => {
      const regex = new RegExp(word, 'g');
      result = result.replace(regex, `<span style="color:red">${word}</span>`);
    });
    return this.sanitizer.bypassSecurityTrustHtml(result);
  }

  questionSelect(data: any) {
    if (data.ICCode !== 'IC73') {
      this.QuestionList = data.questions[0];
    } else {
      const BirthDay = this.ori_data.Birthday;
      const FuncDate = this.ori_data.FuncDate;

      const [birthYear, birthMonth, birthDay] = BirthDay.split('-').map(Number);
      const [funcYear, funcMonth, funcDay] = FuncDate.split('-').map(Number);
      const birthDate = new Date(birthYear, birthMonth - 1, birthDay);
      const funcDate = new Date(funcYear, funcMonth - 1, funcDay);

      // 計算就診當日已滿月齡
      let months =
        (funcDate.getFullYear() - birthDate.getFullYear()) * 12 +
        (funcDate.getMonth() - birthDate.getMonth());
      if (funcDate.getDate() < birthDate.getDate()) {
        months -= 1;
      }

      if (months >= 4 && months <= 5) {
        this.QuestionList = data.questions[0];
      } else if (months >= 6 && months <= 8) {
        this.QuestionList = data.questions[1];
      } else if (months >= 9 && months <= 10) {
        this.QuestionList = data.questions[2];
      }
    }
  }

  GrowConversion() {
    const growResult = this.ori_data.GrowReason;
    if (growResult) {
      const arr = growResult.split(',');
      // 先全部欄位都清空
      this.Form.get('GrowType1')?.setValue(null);
      this.Form.get('GrowType2')?.setValue(null);
      this.Form.get('GrowType3')?.setValue(null);

      arr.forEach((val: any) => {
        switch (val) {
          case '1':
            this.Form.get('GrowType1')?.setValue('1');
            break;
          case '2':
            this.Form.get('GrowType2')?.setValue('1');
            break;
          case '3':
            this.Form.get('GrowType3')?.setValue('1');
            break;
        }
      });
    }
  }

  BodyConversion() {
    const bodyResult = this.ori_data.BobyReason;
    if (bodyResult) {
      const arr = bodyResult.split(',');
      // 先全部欄位都清空
      this.Form.get('BodyType0')?.setValue(null);
      this.Form.get('BodyType1')?.setValue(null);
      this.Form.get('BodyType2')?.setValue(null);
      this.Form.get('BodyType3')?.setValue(null);

      arr.forEach((val: any) => {
        switch (val) {
          case '0':
            this.Form.get('BodyType0')?.setValue('1');
            break;
          case '1':
            this.Form.get('BodyType1')?.setValue('1');
            break;
          case '2':
            this.Form.get('BodyType2')?.setValue('1');
            break;
          case '3':
            this.Form.get('BodyType3')?.setValue('1');
            break;
        }
      });
    }
  }
  //#endregion

  //#region 按鈕功能
  onClose(): void {
    this.dialogRef.close();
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
