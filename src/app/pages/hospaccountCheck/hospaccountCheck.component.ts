import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';

export interface Account {
  no: number;
  unitCode: string;
  unitName: string;
  account: string;
  userName: string;
}

const ACCOUNT_DATA: Account[] = [
  {no: 1, unitCode: '測試機構代碼', unitName: '測試機構名稱', account: 'account001', userName: '李李萍'},
  {no: 2, unitCode: '測試機構代碼', unitName: '測試機構名稱', account: 'account002', userName: '王平敏'},
  {no: 3, unitCode: '測試機構代碼', unitName: '測試機構名稱', account: 'account003', userName: '傅見瑋'},
  // 其他數據...
];

@Component({
  selector: 'app-hospaccountCheck',
  templateUrl: './hospaccountCheck.component.html',
  styleUrls: ['./hospaccountCheck.component.scss']
})
export class HospAccountCheckComponent implements OnInit {
  constructor(
    private router: Router,
    private fb: FormBuilder,
  ){}
  // displayedColumns: string[] = ['no', 'unitCode', 'unitName', 'account', 'userName', 'actions'];
  dataSource = new MatTableDataSource<Account>(ACCOUNT_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  start = true;

  displayedColumns: string[] = ['UserName', 'UserRoleType', 'C_Name', 'HospName', 'DoctorName', 'LastLoginDT', 'Actions'];
  data: any[] = [];
  pageSize = 10;  // 每頁顯示筆數
  currentPage = 1;  // 目前頁碼

  parentApplyForm: any = this.fb.group({
      UserName: [{ value: '', disabled: false }, Validators.required], // 帳號
      C_Name: [{ value: '', disabled: false }, Validators.required], // 醫師名稱
      Specialty: [{ value: '', disabled: false }, Validators.required], // 專科別
      Eamil: [{ value: '', disabled: false }, [Validators.required, Validators.email]], //醫事機構信箱
    });

  get totalPages() {
    return this.data.length > 0 ? Math.ceil(this.data.length / this.pageSize) : 1;
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }
  
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }

  ngOnInit() {
    this.start = true;
    this.dataSource.paginator = this.paginator;

    this.data = [
      { UserName: '陳建宏', C_Name: '陳醫師', Specialty: '內科', Eamil: 'xxx@123.com' },
      { UserName: '林柏宇', C_Name: '林主管', Specialty: '外科', Eamil: 'xgs@456.tw' },
      { UserName: '王志偉', C_Name: '王護理師', Specialty: '家醫科', Eamil: 'xyz@123.com' },
      { UserName: '張家豪', C_Name: '張醫師', Specialty: '神經內科', Eamil: 'ios@634.com' },
    ];
  }

  onSearch(): void {
    console.log('查詢成功')
  }

  editAccount(account: Account) {
    this.router.navigate(['/useraccountcontent', account.no]);
  }

  addAccount() {
    this.router.navigate(['/adduseraccountcontent']);
  }

  back() {
    this.router.navigateByUrl('/parentsapplyAdmin');
  }
}

