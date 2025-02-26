import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';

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
  selector: 'app-useraccount',
  templateUrl: './useraccount.component.html',
  styleUrls: ['./useraccount.component.scss']
})
export class UseracCountComponent implements OnInit {
  constructor(
    private router: Router,
  ){}
  displayedColumns: string[] = ['no', 'unitCode', 'unitName', 'account', 'userName', 'actions'];
  dataSource = new MatTableDataSource<Account>(ACCOUNT_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  start = true;

  ngOnInit() {
    this.start = true;
    this.dataSource.paginator = this.paginator;
  }

  onSearch(): void {
    
  }

  editAccount(account: Account) {
    this.router.navigate(['/useraccountcontent', account.no]);
  }

  addAccount() {
    this.router.navigate(['/adduseraccountcontent', ]);
  }
}

