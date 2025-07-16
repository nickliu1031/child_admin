import { AppComponent } from './../../app.component';
import { ParentApplyService } from './../../providers/services/parent-apply.service';
import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ChildCaseService } from './../../providers/services/child-case.service'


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

  //表單類別
  myForm!: FormGroup;
  today = new Date().toISOString().split('T')[0];



  //測試資料

  questions = [
    { number: '1', category: '食', question: '提供副食品時，都會以小匙小口餵食，且注意食物溫度', answer: '' },
    { number: '2', category: '食', question: '給嬰兒吃八寶粉，珍珠粉，紅嬰水等補充品', answer: '' },
    { number: '3', category: '衣', question: '嬰兒穿的服裝上面有繫繩或身上/頸部有掛項鍊，平安符，奶嘴等物品', answer: '' },
    { number: '4', category: '衣', question: '給幼兒穿的鞋襪沒有止滑效果，幼兒服裝過於寬大或過長', answer: '' },
    { number: '5', category: '住', question: '嬰兒床/遊戲床護欄高度超過孩子的身高，若睡一般床鋪有加護欄', answer: '' },
    { number: '6', category: '住', question: '家中餐桌、茶几或矮櫃上有鋪設桌巾，家具邊緣有突出的硬角或邊，窗簾拉繩垂落在嬰幼兒可接觸到的地方，活動空間的地面未鋪設軟性材質地墊，地面電線、玩具等雜物散置，浴廁地面無防滑裝置', answer: '' },
    { number: '7', category: '住', question: '家中的細小物品(如彈珠、硬幣等)、藥品及美工刀、剪刀等尖銳工具以及清潔劑、殺蟲劑等置於幼兒無法拿取之處', answer: '' },
    { number: '8', category: '行', question: '以汽車搭載嬰兒時，都會將嬰兒放置於後座嬰兒安全座椅且繫妥安全帶', answer: '' },
    { number: '9', category: '行', question: '會背或抱著嬰兒騎乘機車或自行車', answer: '' },
    { number: '10', category: '育', question: '嬰兒有使用學步車', answer: '' },
    { number: '11', category: '育', question: '幫嬰兒洗澡之前都會準備好所有的用品及調好水溫，過程中不會離開浴室', answer: '' },
    {
      number: '12',
      category: '樂',
      question: '購買玩具及嬰幼兒用品時會選擇適齡並有檢驗合格的安全標誌的玩具與用品',
      answer: '',
      images: [
        './assets/images/QualifiedMark/1052790.jpg',
        './assets/images/QualifiedMark/SaveToy.jpg',
        './assets/images/QualifiedMark/ST.jpg',
        './assets/images/QualifiedMark/CE.jpg',
        './assets/images/QualifiedMark/INTER.jpg'
        // 可根據實際圖片檔名增加或調整
      ]
    },
    { number: '13', category: '通則', question: '會將嬰兒單獨放在沒有大人在場的空間(房間、車內等)', answer: '' },
  ]

  check_question = [
    { key: 'height', isInput: true, lable: '身高發育' },
    { key: 'nutrition', isInput: true, lable: '攝食營養' },
    { key: 'behavior', isInput: true, lable: '行為發展' },
    { key: 'parenting', isInput: true, lable: '親子關係' },
    { key: 'safety', isInput: true, lable: '環境安全' }
  ]


  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private commonApiService: CommonApiService,
    private parentApplyService: ParentApplyService,
    private childCaseService: ChildCaseService,
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ChildCaseInquiryComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  async ngOnInit() {
    this.start = true;

    // 取得空表單內容
    const visit: any = await this.get_visit_form();
    const visitData = visit[0];


    // 先建立空的表單，避免畫面出錯
    this.myForm = this.initForm(visitData);

    // 等待共用資料載入（如下拉選單）
    await Promise.all([
      this.get_code_id('VISIT_DISTANCE')
    ]);

    // 如果有從 Dialog 傳來的資料就填入
    if (this.data) {
      this.myForm.patchValue(this.data);
    }
  }


  get_form_data(): void {
    const qaGroup = this.myForm.get('questionAnswers') as FormGroup;
    if (!qaGroup) return;

    this.questions.forEach((question, index) => {
      const controlName = `question_${index}`;
      if (!qaGroup.contains(controlName)) {
        qaGroup.addControl(controlName, new FormControl(''));
      }
    });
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
    const questionAnswersControls: { [key: string]: any } = { remarks: [''] };
    data.questions.forEach((q: any, i: number) => {
      questionAnswersControls['question_' + i] = [q.answer];
    });

    // 回傳整體表單
    return this.fb.group({
      CaseID: [''],
      ChildIdno: [''],
      KidsName: [''],
      BirthDay: [''],
      VisitDate: [''],
      VisitDistance: [''],
      remarks: [''],
      view_object: this.fb.group(viewObjControl),
      questionAnswers: this.fb.group(questionAnswersControls),
      note: ['']
    });
  }


  // private initForm(): FormGroup {
  //   // 建立勾選欄位區塊
  //   const viewObjControl: { [key: string]: FormGroup } = this.check_question.reduce((acc, item) => {
  //     acc[item.key] = this.fb.group({
  //       checked: [false],
  //       remarks: ['']
  //     });
  //     return acc;
  //   }, {} as { [key: string]: FormGroup });

  //   // 建立問答區塊欄位
  //   const questionAnswersControls: { [key: string]: any } = { remarks: [''] };
  //   this.questions.forEach((q, i) => {
  //     questionAnswersControls['question_' + i] = [''];
  //   });

  //   // 回傳整體表單
  //   return this.fb.group({
  //     CaseID: [''],
  //     ChildIdno: [''],
  //     KidsName: [''],
  //     BirthDay: [''],
  //     VisitDate: [''],
  //     // next_VisitDate: [''],
  //     // institution: [''],
  //     VisitDistance: [''],
  //     remarks: [''],
  //     view_object: this.fb.group(viewObjControl),
  //     questionAnswers: this.fb.group(questionAnswersControls),
  //     note: ['']
  //   });
  // }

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
  onSave() {
    const formdata = this.myForm.value;
    console.log(formdata);
    // this.router.navigate([path]);
    alert('儲存');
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
