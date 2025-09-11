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
  Questionslength: number = 0;
  RecordTitle = '';
  QuestionTitle = '';
  Form!: FormGroup;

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

    // 建立表單
    this.createForm();

    // 取得資料
    this.ori_data = this.data.HealthData;

    // 資料帶入
    this.form_item_init();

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
      GrowCheck: new FormControl({ value: '', disabled: false }),
      GrowResult: new FormControl({ value: '', disabled: false }),
      BodyCheck: new FormControl({ value: '', disabled: false }),
      BodyResult: new FormControl({ value: '', disabled: false }),
      DevelopCheck: new FormControl({ value: '', disabled: false }),
      DevelopResult: new FormControl({ value: '', disabled: false }),
      GrowType1: new FormControl({ value: null, disabled: false }),
      GrowType2: new FormControl({ value: null, disabled: false }),
      GrowType3: new FormControl({ value: null, disabled: false }),
      GrowReason: new FormControl({ value: '', disabled: false }),
      BobyType1: new FormControl({ value: null, disabled: false }),
      BobyType1Text: new FormControl({ value: '', disabled: false }),
      BobyType2: new FormControl({ value: null, disabled: false }),
      BobyType3: new FormControl({ value: null, disabled: false }),
      BobyType4: new FormControl({ value: null, disabled: false }),
      BobyReason: new FormControl({ value: '', disabled: false }),
      Question7: new FormControl({ value: null, disabled: false }),
      Question8: new FormControl({ value: null, disabled: false }),
      Question9: new FormControl({ value: null, disabled: false }),
      Question10: new FormControl({ value: null, disabled: false }),
      Question11: new FormControl({ value: null, disabled: false }),
      ICCode: new FormControl({ value: null, disabled: false }),
      IC15Check: new FormControl({ value: null, disabled: false }),
      ICCodeCheck: new FormControl({ value: null, disabled: false }),

      Questions: new FormControl({ value: this.Questions, disabled: false }),
    };

    // 動態根據題目數量建立 Col1 ~ ColN
    this.Questions.forEach((q, idx) => {
      group['Col' + (idx + 1)] = new FormControl({ value: null, disabled: false });
    });

    this.Form = new FormGroup(group);

    // 設定[發展異常提項]欄位跨越長度
    const q = this.Questions.length
    this.Questionslength = 2 + q
  }

  form_item_init() {
    // 更新表單資料
    this.Form.patchValue(this.ori_data, { emitEvent: false });

    console.log(this.Form.get('Sex')?.value)

    // 欄位全部鎖定
    // this.Form.disable();

    // 取得題目Title
    const Birthday = this.CaseInfo.BirthDay
    const Funcdate = this.ori_data.FuncDate
    this.RecordTitle = this.getRecordTitle(Birthday, Funcdate)
    this.QuestionTitle = this.getQuestionTitle(Birthday)

    // 計算年紀
    // const age = this.commonService.getAgeString(this.Form.get('Birthday')?.value)
    // this.Form.get('Age')?.setValue(age);
  }
  //#endregion

  //#region 取得資料
  // 取得題目
  async get_Health_question() {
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
  getRecordTitle(BirthDay: string, FuncDate: string): string {
    if (!BirthDay) return '兒童預防保健檢查紀錄表';
    // 假設 Birthday 格式為 "YYYY/MM/DD"
    const today = new Date();
    const [year, month, day] = BirthDay.split('/').map(Number);
    const birthDate = new Date(year, month - 1, day);
    // 計算已滿月齡
    let months =
      (today.getFullYear() - birthDate.getFullYear()) * 12 +
      (today.getMonth() - birthDate.getMonth());
    if (today.getDate() < birthDate.getDate()) {
      months -= 1;
    }
    // 六次分組
    if (months >= 0 && months <= 1) {
      return '第一次『0至2個月』兒童預防保健檢查紀錄表';
    } else if (months >= 2 && months <= 3) {
      return '第二次『2至4個月』兒童預防保健檢查紀錄表';
    } else if (months >= 4 && months <= 10) {
      return '第三次『4至10個月』兒童預防保健檢查紀錄表';
    } else if (months >= 11 && months <= 17) {
      return '第四次『10個月至1.5歲』兒童預防保健檢查紀錄表';
    } else if (months >= 18 && months <= 23) {
      return '第五次『1.5至2歲』兒童預防保健檢查紀錄表';
    } else if (months >= 24 && months <= 35) {
      return '第六次『2至3歲』兒童預防保健檢查紀錄表';
    } else {
      return '兒童預防保健檢查紀錄表';
    }
  }

  getQuestionTitle(BirthDay: string): string {
    if (!BirthDay) return '';
    // 假設 Birthday 格式為 "YYYY/MM/DD"
    const today = new Date();
    const [year, month, day] = BirthDay.split('/').map(Number);
    const birthDate = new Date(year, month - 1, day);
    // 計算月齡
    let months =
      (today.getFullYear() - birthDate.getFullYear()) * 12 +
      (today.getMonth() - birthDate.getMonth());
    if (today.getDate() < birthDate.getDate()) {
      months -= 1;
    }
    // 判斷標題
    if (months >= 4 && months < 5) {
      return '4-5個月';
    } else if (months >= 6 && months < 8) {
      return '6至8個月';
    } else if (months >= 9 && months < 10) {
      return '9至10個月';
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
