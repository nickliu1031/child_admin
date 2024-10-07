import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { Pgroup } from '../pgroup/pgroup.component';

export interface program {
  no: number;
  name: string;
  seq: string;
  href: string;
  isShow: string;
  pgroup: string;
}

const PROGRAM_DATA: program[] = [
  {no: 1, name: '帳號申請及登入', seq: '1', href: '/useraccount', isShow: '李李萍', pgroup: '帳號管理'},
  {no: 2, name: '帳號審核/權限管理', seq: '2', href: '/useraccount', isShow: '王平敏', pgroup: '帳號管理'},
  {no: 3, name: '全國幼兒清冊管理', seq: '1', href: '/kidCaseBase', isShow: '傅見瑋', pgroup: '全國幼兒清冊管理'},
  // 其他數據...
];

@Component({
  selector: 'app-program',
  templateUrl: './program.component.html',
  styleUrls: ['./program.component.scss']
})
export class ProgramComponent implements OnInit {
  constructor(
    private router: Router,
  ){}
  displayedColumns: string[] = ['no', 'name', 'seq', 'href', 'isShow','pgroup', 'actions'];
  dataSource = new MatTableDataSource<program>(PROGRAM_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit() {
    this.dataSource.paginator = this.paginator;
  }

  onSearch(): void {
    
  }

  editProgram(program: program) {
    this.router.navigate(['/programContent', program.no]);
  }

  editProgramReturn(){
    this.router.navigate(['/program']);
  }

  addProgram() {
    this.router.navigate(['/addProgramContent', ]);
  }
}

