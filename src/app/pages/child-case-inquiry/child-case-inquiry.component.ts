import { AppComponent } from './../../app.component';
import { ParentApplyService } from './../../providers/services/parent-apply.service';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';


@Component({
  selector: 'app-child-case-inquiry',
  templateUrl: './child-case-inquiry.component.html',
  styleUrl: './child-case-inquiry.component.scss',

})
export class ChildCaseInquiryComponent {
  start = true;
  tabs = '1';
  selectedTab = '';

  //表單類別
  myForm: FormGroup;
  today = new Date().toISOString().split('T')[0];

  //測試資料
  child = [
    { child_number: '11302110051', name: '劉小明', view_date: '114/10/25', child_id: 'A123456789', child_birthday: '113/01/01', institution: '測試用機構院所' }
  ]
  questions = [
    // { number: '題號', category: '類別', question: '題目', answer: '是否有題目所列的行為、物件、描述' },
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
    { key: 'safety', isInput: true, lable: '環境安全' },
    // { key: 'other', isInput: true, lable: '其他說明' }
  ]

  items = [
    { label: '身長發育:', checked: false, content: '' },
    { label: '攝食營養:', checked: false, content: '' },
    { label: '行為發展:', checked: false, content: '' },
    { label: '親子關係:', checked: false, content: '' },
    { label: '環境安全:', checked: false, content: '' },
    // { label: '其他說明:', checked: false, content: '' }
  ];


  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private commonApiService: CommonApiService,
    private parentApplyService: ParentApplyService,
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ChildCaseInquiryComponent>
  ) {
    // 動態設定勾選表單內容
    const viewObjControl: any = this.check_question.reduce((acc: { [key: string]: FormGroup }, item: { isInput: boolean; key: string }) => {
      acc[item.key] = this.fb.group({
        checked: [false], // checkbox 是否勾選
        remarks: [''] // textarea 記錄內容
      });
      return acc;
    }, {});

    const questionAnswersControls: { [key: string]: any } = { remarks: [''] };
    this.questions.forEach((q, i) => {
      questionAnswersControls['question_' + i] = [''];
    });

    this.myForm = this.fb.group({
      child_number: [''],
      child_id: [''],
      name: [''],
      child_birthday: [''],
      view_date: [''],
      next_view_date: [''],
      institution: [''],
      distance: [''],
      remarks: [''],
      view_object: this.fb.group(viewObjControl),
      questionAnswers: this.fb.group(questionAnswersControls),
      note: ['']
    });
  }

  get_form_data() {
    // 動態設定表單內容
    this.questions.forEach((question, index) => {
      this.myForm.addControl(`child_${index}`, new FormControl(''));
    });
  }

  //接收資料用
  // child :any = [];
  // questions :any = [];



  //測試資料
  distance = [
    { distance: '1公里內', value: '1km' },
    { distance: '5公里內', value: '5km' },
    { distance: '10公里內', value: '10km' },
    { distance: '20公里內', value: '20km' },
    { distance: '25公里內', value: '25km' },
  ]


  ngOnInit() {
    this.start = true;

    // 取得表單內容
    this.myForm.patchValue(this.child[0]);

    const questions_control: { [key: string]: FormControl } = { remarks: this.fb.control('') };
    this.questions.forEach((q, index) => {
      questions_control[`question_${index}`] = this.fb.control('');
    });
    this.myForm.setControl('questionAnswers', this.fb.group(questions_control));

  }

  onClose(): void {
    this.dialogRef.close();
  }

  //#region get資料 命名暫定 api未完成、未測試
  // async get_child_data(){
  //   const data_import : any = {

  //   }
  //   return new Promise((resolve, reject) => {
  //     this.parentApplyService.get_child_data(data_import).subscribe(
  //       (response : any) => {
  //         if(response.object.length > 0){
  //           resolve(response.object[0]);
  //         }else{
  //           resolve({});
  //         }
  //       },
  //       (error) => {
  //         reject(error);
  //       }
  //     );
  //   });
  // }

  //#region 送出關閉按鈕
  onclose() {
    // 導向新的網址
    this.router.navigate(['/child_info']);
  }

  onsubmit(path: string) {
    // const formdata = this.myForm.value;
    // console.log(formdata);
    // this.router.navigate([path]);
    alert('送出');

  }
  //#endregion

  //#region 影印按鈕  改成儲存按鈕
  onAdd(path: string) {
    // const formdata = this.myForm.value;
    // console.log(formdata);
    // this.router.navigate([path]);
    alert('儲存');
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
