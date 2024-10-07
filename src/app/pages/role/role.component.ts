import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';

export interface Role {
  no: number;
  name: string;
  code: string;
  parentId: string;
}

const ROLE_DATA: Role[] = [
  {no: 1, name: '管理中心承辦', code: 'MC', parentId: '醫事司'},
  {no: 2, name: '縣市承辦', code: 'CH', parentId: '管理中心'},
  {no: 3, name: '醫療院所', code: 'HP', parentId: '縣市承辦'},
  // 其他數據...
];

@Component({
  selector: 'app-role',
  templateUrl: './role.component.html',
  styleUrls: ['./role.component.scss']
})
export class RoleComponent implements OnInit {
  constructor(
    private router: Router,
  ){}
  displayedColumns: string[] = ['no', 'name', 'code', 'parentId', 'actions'];
  dataSource = new MatTableDataSource<Role>(ROLE_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit() {
    this.dataSource.paginator = this.paginator;
  }

  onSearch(): void {
    
  }

  editRole(role: Role) {
    this.router.navigate(['/roleContent', role.no]);
  }

  editRoleReturn(){
    this.router.navigate(['/role']);
  }

  addRole() {
    this.router.navigate(['/addRoleContent', ]);
  }
}

