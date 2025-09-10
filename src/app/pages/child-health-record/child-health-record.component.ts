import { Component, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup } from '@angular/forms';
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

  healthData: any = null;
  AgeRange = '';
  Questionslength: number = 0;

  //表單類別
  // Form!: FormGroup;
  today = new Date().toISOString().split('T')[0];
  form: any;

  questions = [
    {
      code: "1",
      text: "直著抱時，頸部已經挺直，且頭可左右自由轉動嗎？",
      highlight: []
    },
    {
      code: "2",
      text: "俯臥時，會用兩隻前臂支撐將頭抬高至90度嗎？",
      highlight: ["俯臥時"]
    }
  ]

  // questions = [
  //   {
  //     "code": "1",
  //     "text": "直著抱時，頸部已經挺直，且頭可左右自由轉動嗎？",
  //     "highlight: []"
  //   },
  //   {
  //     "code": "2",
  //     "text": "俯臥時，會用兩隻前臂支撐將頭抬高至90度嗎？",
  //     "highlight: []"
  //   }
  // ]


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

    if (this.data.mode === 'add') {
      // ➕ 新增：取得空白表單
      const visit: any = await this.get_visit_form();
      this.healthData = visit[0];
    } else if (this.data.mode === 'edit') {
      // ✏️ 編輯：直接用傳入的資料
      this.healthData = this.data.FormItem;
    }

    // 建立表單
    // this.Form = this.initForm(this.healthData);

    // 取得下拉選單等共用資料
    await Promise.all([
      this.get_code_id('VISIT_DISTANCE')
    ]);

    // 填入共用個案資料
    if (this.CaseInfo) {
      this.Form.patchValue(this.CaseInfo);
    }

    if (this.data.mode === 'edit') {
      this.Form.patchValue(this.healthData);

      this.getQuestionslength();

      this.Form.get('Questions')?.setValue(this.questions);
    } else if (this.data.mode === 'add') {
      this.Form.get('VisitDate')?.setValue(this.data.healthData);
      this.Form.get('VisitDistance')?.setValue('1');
    }

    // 訂閱表單變化
    this.form_change();

  }
  //#endregion

  //#region 欄位功能
  Form: any = this.fb.group({
    FuncDate: [{ value: '', disabled: true }],
    Name: [{ value: '', disabled: true }],
    PersonalID: [{ value: '', disabled: true }],
    Phone1: [{ value: '', disabled: true }],
    Birthday: [{ value: '', disabled: true }],
    Age: [{ value: '', disabled: true }],
    PrematureYear: [{ value: '', disabled: true }],
    PrematureMonth: [{ value: '', disabled: true }],
    PrematureDate: [{ value: '', disabled: true }],
    Sex: [{ value: '', disabled: true }],
    Address: [{ value: '', disabled: true }],
    Height: [{ value: '', disabled: true }],
    HeightPercent: [{ value: '', disabled: true }],
    Weight: [{ value: '', disabled: true }],
    WeightPercent: [{ value: '', disabled: true }],
    Head: [{ value: '', disabled: true }],
    HeadPercent: [{ value: '', disabled: true }],
    HealthResult: [{ value: '', disabled: false }],
    GrowCheck: [{ value: '', disabled: false }],
    GrowResult: [{ value: '', disabled: false }],
    BodyCheck: [{ value: '', disabled: false }],
    BodyResult: [{ value: '', disabled: false }],
    DevelopCheck: [{ value: '', disabled: false }],
    DevelopResult: [{ value: '', disabled: false }],
    GrowType1: [{ value: null, disabled: false }],
    GrowType2: [{ value: null, disabled: false }],
    GrowType3: [{ value: null, disabled: false }],
    GrowReason: [{ value: '', disabled: false }],
    BobyType1: [{ value: null, disabled: false }],
    BobyType1Text: [{ value: '', disabled: false }],
    BobyType2: [{ value: null, disabled: false }],
    BobyType3: [{ value: null, disabled: false }],
    BobyType4: [{ value: null, disabled: false }],
    BobyReason: [{ value: '', disabled: false }],
    Question7: [{ value: null, disabled: false }],
    Question8: [{ value: null, disabled: false }],
    Question9: [{ value: null, disabled: false }],
    Question10: [{ value: null, disabled: false }],
    Question11: [{ value: null, disabled: false }],
    Questions: [{ value: [], disabled: false }],
    Col1: [{ value: null, disabled: false }],
    Col2: [{ value: null, disabled: false }],
    Col3: [{ value: null, disabled: false }],
    Col4: [{ value: null, disabled: false }],
    Col5: [{ value: null, disabled: false }],
    Col6: [{ value: null, disabled: false }],
    Col7: [{ value: null, disabled: false }],
    Col8: [{ value: null, disabled: false }],
    Col9: [{ value: null, disabled: false }],
    Col10: [{ value: null, disabled: false }],
    ICCode: [{ value: null, disabled: false }],
    IC15Check: [{ value: null, disabled: false }],
    ICCodeCheck: [{ value: null, disabled: false }],

  });

  form_change() {
    // 根據FormNO，自動更新標題
    const formNo = this.healthData.FormNo

    const title = this.getRecordTitle(formNo);
    this.Form.get('RecordTitle')?.setValue(title);

    // 計算年紀
    const age = this.getAgeString(this.Form.get('BirthDay')?.value);
    this.Form.get('age')?.setValue(age);
  }

  // 設定[發展異常提項]欄位跨越長度
  getQuestionslength() {
    const q = this.questions.length
    this.Questionslength = 2 + q
  }
  //#endregion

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

  //#region 資料處理
  // 取得訪視單名稱
  getRecordTitle(formNo: string): string {
    if (formNo === '1') {
      return '第一次『0至2個月』兒童預防保健檢查紀錄表';
    } else if (formNo === '2') {
      return '第二次『2至4個月』兒童預防保健檢查紀錄表';
    } else if (formNo === '3') {
      return '第三次『4至6個月』兒童預防保健檢查紀錄表';
    } else if (formNo === '4') {
      return '第四次『6至1.5歲』兒童預防保健檢查紀錄表';
    } else if (formNo === '5') {
      return '第五次『1.5至2歲』兒童預防保健檢查紀錄表';
    } else if (formNo === '6') {
      return '第六次『2至3歲』兒童預防保健檢查紀錄表';
    } else {
      return '兒童預防保健檢查紀錄表';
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

  // 取得年紀
  getAgeString(value: string) {
    const age = this.commonService.getAgeString(value)
    return age;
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
