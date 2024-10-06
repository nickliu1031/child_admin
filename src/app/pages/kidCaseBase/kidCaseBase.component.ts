import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';

export interface KidCaseBase {
  no: number;
  unitCode: string;
  unitName: string;
  account: string;
  userName: string;
}

const KIDCASEBASE_DATA: KidCaseBase[] = [
  {no: 1, unitCode: '測試機構代碼', unitName: '測試機構名稱', account: 'account001', userName: '李李萍'},
  {no: 2, unitCode: '測試機構代碼', unitName: '測試機構名稱', account: 'account002', userName: '王平敏'},
  {no: 3, unitCode: '測試機構代碼', unitName: '測試機構名稱', account: 'account003', userName: '傅見瑋'},
  // 其他數據...
];

@Component({
  selector: 'app-kidCaseBase',
  templateUrl: './kidCaseBase.component.html',
  styleUrls: ['./kidCaseBase.component.scss']
})
export class KidCaseBaseComponent implements OnInit {
  constructor(
    private router: Router,
  ){}
  displayedColumns: string[] = ['no', 'unitCode', 'unitName', 'account', 'userName', 'actions'];
  dataSource = new MatTableDataSource<KidCaseBase>(KIDCASEBASE_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit() {
    this.dataSource.paginator = this.paginator;
  }

  onSearch(): void {
    
  }

  editAccount(kidCaseBase: KidCaseBase) {
    this.router.navigate(['/kidCaseBaseContent', kidCaseBase.no]);
  }

  editAccountReturn(){
    this.router.navigate(['/kidCaseBase']);
  }

  addAccount() {
    this.router.navigate(['/addkidCaseBaseContent', ]);
  }
}

