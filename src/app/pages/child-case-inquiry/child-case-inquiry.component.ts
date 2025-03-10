import { ChangeDetectionStrategy, Component } from '@angular/core';



@Component({
  selector: 'app-child-case-inquiry',
  templateUrl: './child-case-inquiry.component.html',
  styleUrl: './child-case-inquiry.component.scss',

})
export class ChildCaseInquiryComponent {
  start = true;
  tabs = '1';
  selectedTab = '';

  child = [
    {name : '劉小明', view_date : '114/10/25' , child_id : 'A123456789' , child_birthday : '113/01/01'}
  ]

  questions = [
    // { number: '題號', category: '類別', question: '題目', answer: '是否有題目所列的行為、物件、描述' },
    { number: '1', category: '食', question: '提供副食品時，都會以小匙小口餵食，且注意食物溫度', answer: '' },
    { number: '2', category: '食', question: '給嬰兒吃八寶粉，珍珠粉，紅嬰水等補充品', answer: '' },
    { number: '3', category: '衣', question: '嬰兒穿的服裝上面有繫繩或身上/頸部有掛項鍊，平安符，奶嘴等物品', answer: '' },
    { number: '4', category: '衣', question: '給幼兒穿的鞋襪沒有止滑效果，幼兒服裝過於寬大或過長', answer: '' },
    { number: '5', category: '住', question: '嬰兒床/遊戲床護欄高度超過孩子的身高，若睡一般床鋪有加護欄', answer: '' },
    //測試資料
  ]


  ngOnInit() {
    this.start = true;
  }

  onclose(){
    //關閉畫面畫
  }

  onsubmit(){
    //送出按鈕
    console.log('送出');
    alert('送出');
  }

  onPrint(){
    //影印按鈕
    // 取得 .content 的 HTML 內容
    const printContent = document.querySelector('.content')?.innerHTML;
    // 創建一個新的窗口
    const printWindow = window.open('', '', 'width=600,height=600');
    printWindow?.document.write('<html><head><title>Print</title>');
    // 引入現有的 CSS 文件
    printWindow?.document.write('<link rel="stylesheet" type="text/css" href="path/to/your/css/file.css">');
    printWindow?.document.write('</head><body >');
    printWindow?.document.write(printContent || '');
    printWindow?.document.write('</body></html>');
    printWindow?.document.close();
    printWindow?.print();
  }
}
