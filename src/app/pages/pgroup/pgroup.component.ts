import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';

export interface Pgroup {
  no: number;
  name: string;
  code: string;
  seq: string;
  isShow: boolean;
}

const PGROUP_DATA: Pgroup[] = [
  {no: 1, name: '帳號管理', code: 'SA', seq: '1',isShow: true},
  {no: 2, name: '全國幼兒清冊管理', code: 'NC', seq: '2',isShow: true},
  {no: 3, name: '幼兒個案管理', code: 'CM', seq: '3',isShow: true},

  // 其他數據...
];

@Component({
  selector: 'app-pgroup',
  templateUrl: './pgroup.component.html',
  styleUrls: ['./pgroup.component.scss']
})
export class PgroupComponent implements OnInit {
  constructor(
    private router: Router,
  ){}
  displayedColumns: string[] = ['no','name', 'code', 'seq', 'isShow','actions'];
  dataSource = new MatTableDataSource<Pgroup>(PGROUP_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit() {
    this.dataSource.paginator = this.paginator;
  }

  onSearch(): void {
    
  }

  editPgroup(pgroup: Pgroup) {
    this.router.navigate(['/pgroupContent', pgroup.no]);
  }

  editPgroupReturn(){
    this.router.navigate(['/pgroup']);
  }

  addNavbar() {
    this.router.navigate(['/addPgroupContent', ]);
  }
}

