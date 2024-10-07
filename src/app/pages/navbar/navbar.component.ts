import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';

export interface Navbar {
  no: number;
  name: string;
  type: string;
  seq: string;
  isShow: string;
  parentName: string;
}

const NAVBAR_DATA: Navbar[] = [
  {no: 1, name: '計畫簡介', type: 'THTML', seq: '1', isShow: '是',parentName:''},
  {no: 2, name: '幼兒專責醫師的重要性', type: 'THTML', seq: '1', isShow: '是',parentName:'計畫簡介'},
  {no: 2, name: '承辦縣市聯絡窗口', type: 'HTML', seq: '2', isShow: '是',parentName:'計畫簡介'},
  // 其他數據...
];

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
  constructor(
    private router: Router,
  ){}
  navbar: any;
  displayedColumns: string[] = ['no', 'name', 'type', 'seq', 'isShow', 'parentName', 'actions'];
  dataSource = new MatTableDataSource<Navbar>(NAVBAR_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit() {
    this.dataSource.paginator = this.paginator;
  }

  onSearch(): void {
    
  }

  editNavbar(navbar: Navbar) {
    this.router.navigate(['/navbarContent', navbar.no]);
  }

  editNavbarReturn(){
    this.router.navigate(['/navbar']);
  }

  addNavbar() {
    this.router.navigate(['/addnavbarContent', ]);
  }
}

