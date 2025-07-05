import { ParentsDownloadComponent } from './../parents-download/parents-download.component';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';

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


const ORGAN_DATA: Organ[] = [
  { no: 1, hospitalCode: 'H001', hospitalName: '台大醫院', organType: '心臟', doctorName: '陳醫師' },
  { no: 2, hospitalCode: 'H002', hospitalName: '長庚醫院', organType: '肝臟', doctorName: '林醫師' },
  { no: 3, hospitalCode: 'H003', hospitalName: '榮總醫院', organType: '腎臟', doctorName: '王醫師' },
  { no: 4, hospitalCode: 'H001', hospitalName: '台大醫院', organType: '肺臟', doctorName: '張醫師' },
  { no: 5, hospitalCode: 'H004', hospitalName: '三軍總醫院', organType: '角膜', doctorName: '李醫師' },
  // 其他數據...
];

const QUERY_DATA: QueryData[] = [
  { organ_name: '管理中心', organ_type: '管理中心', organ_code: '-', city: '台北市', area: '內湖區', address: '測試路一段', contact_person: '劉OO', email: 'abc@abc.com.tw', manage: '-', status: '啟用' },
  { organ_name: '台北市衛生局', organ_type: '衛生局', organ_code: '-', city: '台北市', area: '內湖區', address: '測試路一段', contact_person: '劉OO', email: 'abc@abc.com.tw', manage: '管理中心', status: '啟用' },
  { organ_name: 'XX醫療院所', organ_type: '醫療院所', organ_code: '12345678', city: '台北市', area: '內湖區', address: '測試路一段', contact_person: '劉OO', email: 'abc@abc.com.tw', manage: '台北市衛生局', status: '停用' }
];

@Component({
  selector: 'app-hospital-organ',
  templateUrl: './hospital-organ.component.html',
  styleUrls: ['./hospital-organ.component.scss']
})
export class HospitalOrganComponent implements OnInit {
  organForm: FormGroup;
  constructor(
    private fb: FormBuilder,
    private router: Router,
  ) {
    this.organForm = this.fb.group({
      HOSPITAL_CODE: [''],
      HOSPITAL_NAME: [''],
      DOCTOR_NAME: [''],
      EMAIL: [''],
      DOCTOR_PHONE: [''],
      HOSPITAL_ADDR: [''],
      CNTCODE: [''],
      TWNSPCODE: [''],
      VILGCODE: [''],
      STATUS: ['1'], // default為 "是"
    });
  }

  displayedColumns: string[] = ['no', 'hospitalCode', 'hospitalName', 'organType', 'doctorName', 'actions'];
  dataSource = new MatTableDataSource<Organ>(ORGAN_DATA);
  query_data_columns: string[] = ['organ_name', 'organ_type', 'organ_code', 'city', 'area', 'address', 'contact_person', 'email', 'manage', 'status', 'actions'];
  queryDataSource = new MatTableDataSource<QueryData>(QUERY_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  organTypes = [
    { ORGAN_ID: 'organ1', CODE_DESC: '心臟' },
    { ORGAN_ID: 'organ2', CODE_DESC: '肝臟' },
    { ORGAN_ID: 'organ3', CODE_DESC: '腎臟' },
    { ORGAN_ID: 'organ4', CODE_DESC: '肺臟' },
    { ORGAN_ID: 'organ5', CODE_DESC: '角膜' },
  ];

  // 分頁相關變數
  allData: any[] = [];
  pageSize = 10;
  totalPages = 40;
  totalItems = 397;
  goToPageNumber = 1;
  currentPage = 1;
  start = true;
  cityAreaA: any[] = []; // 縣市資料
  city_area_b_list: any[] = []; // 區域資料
  hosp_organ: any[] = []; // 醫事司資料
  selectedOrgan: string = "";

  ngOnInit() {
    this.start = true;
    this.dataSource.paginator = this.paginator;
    this.fetchData();

    //模擬醫事司
    this.hosp_organ = [
      { organValue: 'H001', organName: '管理中心', parent: null },
      { organValue: 'H002', organName: '新北市衛生局', parent: 'H001' },
      { organValue: 'H003', organName: 'XX診所', parent: 'H002' },
      { organValue: 'H004', organName: 'XX診所', parent: 'H002' },
      { organValue: 'H005', organName: '台北市衛生局', parent: 'H001' },
      { organValue: 'H006', organName: 'XX診所', parent: 'H005' },
      { organValue: 'H007', organName: 'XX診所', parent: 'H005' },
      // 其他醫事司...
    ];

    // 模擬獲取縣市數據
    this.cityAreaA = [
      { areaCode: 'TPE', areaName: '台北市' },
      { areaCode: 'NTP', areaName: '新北市' },
      { areaCode: 'TYC', areaName: '桃園市' },
      // 其他縣市...
    ];

    // 模擬獲取區域數據
    this.city_area_b_list = [
      { areaCode: 'TPE01', areaName: '中正區' },
    ];
  }

  getOrganHierarchy(organ: any): string {
    let hierarchy = organ.organName;
    let parent = this.hosp_organ.find(x => x.organValue === organ.parent);
    while (parent) {
      hierarchy = parent.organName + ' / ' + hierarchy;
      parent = this.hosp_organ.find(x => x.organValue === parent.parent);
    }
    return hierarchy;
  }

  onCityChange(selectCity: any) {
    this.city_area_b_list = this.cityAreaA[selectCity] || [];
  }

  getOrganTypes(): void {
    this.organForm.setControl('organTypes', this.organTypes);
  }

  onSearch(): void {
    // 實現搜尋邏輯
    console.log('執行搜尋');
  }

  FromClear(): void {
    // 清除表單
    console.log('清除表單');
  }

  editOrgan(organ: Organ) {
    this.router.navigate(['/hospitalorgancontent', organ.no]);
  }

  addOrgan() {
    this.router.navigate(['/addhospitalorgan']);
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

}
