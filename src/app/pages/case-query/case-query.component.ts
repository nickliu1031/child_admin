import { ChangeDetectionStrategy, Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { AuthService } from '../../pages/auth/auth.service';


export interface Organ {
  no: number;
  hospitalCode: string;
  hospitalName: string;
  organType: string;
  doctorName: string;
}

export interface QueryData {
  organ_name: string;
  organ_type: string;
  organ_code: string;
  city: string;
  area: string;
  address: string;
  contact_person: string;
  email: string;
  manage: string;
  status: string;
}



const case_status = [
  { text: '填寫中尚未派案(指定收案)', value: '1' },
  { text: '已派案未收案(指定收案)', value: '2' },
  { text: '填寫中尚未收案', value: '3' },
  { text: '已收案待審查', value: '4' },
  { text: '審查通過', value: '5' },
  { text: '審查不通過', value: '6' },
  { text: '已結案', value: '7' },
  { text: '未結案', value: '8' },
  { text: '待更新', value: '9' }
];

const case_close_type = [
  { text: '自行收案', value: '1' },
  { text: '指定收案', value: '2' },
];

const tracking_case_type = [
  { text: '滿三歲未結案', value: '1' },
  { text: '收案滿月幼兒身分證仍為空白', value: '2' },
  { text: '全部', value: '3' },
]


const QUERY_DATA: QueryData[] = [
  { organ_name: '管理中心', organ_type: '管理中心', organ_code: '-', city: '台北市', area: '內湖區', address: '測試路一段', contact_person: '劉OO', email: 'abc@abc.com.tw', manage: '-', status: '啟用' },
  { organ_name: '台北市衛生局', organ_type: '衛生局', organ_code: '-', city: '台北市', area: '內湖區', address: '測試路一段', contact_person: '劉OO', email: 'abc@abc.com.tw', manage: '管理中心', status: '啟用' },
  { organ_name: 'XX醫療院所', organ_type: '醫療院所', organ_code: '12345678', city: '台北市', area: '內湖區', address: '測試路一段', contact_person: '劉OO', email: 'abc@abc.com.tw', manage: '台北市衛生局', status: '停用' }
];

@Component({
  selector: 'app-case-query',
  templateUrl: './case-query.component.html',
  styleUrl: './case-query.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CaseQueryComponent implements OnInit {
  casequeryForm: FormGroup;
  dataSource = new MatTableDataSource<QueryData>(QUERY_DATA);
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
  ) {
    this.casequeryForm = this.fb.group({
      case_takecare_date: [''],  //1=今年照護期程 2=已滿三歲未結案 3=其他照護時程
      case_id: [''], //幼兒身分證
      case_birthday: [''], //幼兒生日
      case_status: ['', ''], //個案狀態[text,value]
      doctor_name: [''], //醫師姓名
      case_type: [''], //收案類型
      trace_case_type: [''], //追蹤管理事項
      case_age: [''], //年齡
    });

  }


  user_obj: any = {};
  startDate: Date | null = null;
  endDate: Date | null = null;
  allData: any[] = [];
  pageSize = 10;
  totalPages = 40;
  totalItems = 397;
  goToPageNumber = 1;
  currentPage = 1;
  //各縣市
  cityAreaA: any[] = [];
  cityAreaB: any[] = [];
  case_status: any[] = case_status; // 案件狀態
  case_close_type: any[] = case_close_type; // 案件結案類型
  tracking_case_type: any[] = tracking_case_type; // 追蹤案件類型

  city_area_b_list: any = [];
  now_city_area_b_list: any[] = [];
  reserve_status_list = [];
  ccase_status_list = [];

  ngOnInit() {
    const today = new Date();
    const matdate = this.date_change(today);
    this.casequeryForm.get('case_takecare_date')?.setValue(matdate); // 設定預設值為今天日期
    console.log('今天日期:', matdate);
    this.fetchData(); // 初始化時獲取數據
    this.user_obj = this.authService.get_usr_obj();
    // 呼叫 getCityAreaA 獲取家長居住城市清單
    this.commonApiService.getCityArea().subscribe(
      (data) => {
        this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
        this.cityAreaB = data.filter((options: any) => options.areaType === 'B');

        //初始先設定全部
        this.city_area_b_list = [...this.cityAreaB];
        this.now_city_area_b_list = [...this.cityAreaB];
      },
      (error) => {
        console.error('Error fetching cityarea:', error);
      }
    );

    // 獲取選項清單
    this.get_code_id('CONTACT_STATUS');
    this.get_code_id('CASE_ACCEPT_LIST_STATUS');
  }


  date_change(date : Date): string {
    const year = date.getFullYear();
    const month = this.padZero(date.getMonth() + 1); // 月份從 0 開始
    const day = this.padZero(date.getDate());

    return `${year}/${month}/${day}`;

  }

  padZero(n: number): string {
    return n < 10 ? '0' + n : n.toString();
  }


  url_to_page(path: string) {
    this.router.navigate([path]);
    //console.log('Add_new');
  }

  //分頁
  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  //跳轉到指定頁面
  goToSpecificPage() {
    if (this.goToPageNumber >= 1 && this.goToPageNumber <= this.totalPages) {
      this.currentPage = this.goToPageNumber;
    }
  }

  //分頁
  fetchData() {
    this.allData = [];  //到時候替換資料
    this.totalItems = this.allData.length;

    this.setPageData(3, this.currentPage);
  }

  onPageChange(event: PageEvent) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.setPageData(this.currentPage, this.pageSize);
  }

  //計算顯示的資料
  setPageData(pageIndex: number, pageSize: number) {
    const startIndex = pageIndex * pageSize;
    const endIndex = startIndex + pageSize;
    const pageData = this.allData.slice(startIndex, endIndex);
    this.dataSource.data = pageData;
  }

  onSearch() {

    // 實現搜尋邏輯
    console.log('執行搜尋');
    const formdata = this.casequeryForm.value;
    console.log(formdata);
    //this.router.navigate([path]);
    alert('搜尋');

  }

  FromClear(): void {
    // 清除表單
    console.log('清除表單');
  }

  addOrgan() {
    this.router.navigate(['/addhospitalorgan']);
  }

  // #region api
  //抓市區資料
  async get_city_area_code() {
    return new Promise((resolve, reject) => {
      this.commonApiService.getCityArea().subscribe(
        (data) => {
          this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
          this.cityAreaB = data.filter((options: any) => options.areaType === 'B');  //先塞資料進去cityB
          resolve('');
        },
        (error) => {
          console.error('CityArea search error:', error);
          resolve('');
        }
      );
    })
  }

  get_code_id(code_id: string) {
    const data_import = {
      CODE_ID: code_id,
    };

    this.commonApiService.get_code_id(data_import).subscribe(
      (response: any) => {
        const list = response.map((option: any) => {
          return {
            'name': option.codeDtlDesc,
            'value': option.codeNo,
          }
        });
        if (code_id === 'CONTACT_STATUS') {
          this.reserve_status_list = list;
        } else if (code_id === 'CASE_ACCEPT_LIST_STATUS') {
          this.ccase_status_list = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }
  //#endregion


}
