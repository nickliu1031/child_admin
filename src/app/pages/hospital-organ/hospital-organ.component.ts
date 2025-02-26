import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';

export interface Organ {
  no: number;
  hospitalCode: string;
  hospitalName: string;
  organType: string;
  doctorName: string;
}

const ORGAN_DATA: Organ[] = [
  {no: 1, hospitalCode: 'H001', hospitalName: '台大醫院', organType: '心臟', doctorName: '陳醫師'},
  {no: 2, hospitalCode: 'H002', hospitalName: '長庚醫院', organType: '肝臟', doctorName: '林醫師'},
  {no: 3, hospitalCode: 'H003', hospitalName: '榮總醫院', organType: '腎臟', doctorName: '王醫師'},
  {no: 4, hospitalCode: 'H001', hospitalName: '台大醫院', organType: '肺臟', doctorName: '張醫師'},
  {no: 5, hospitalCode: 'H004', hospitalName: '三軍總醫院', organType: '角膜', doctorName: '李醫師'},
  // 其他數據...
];

@Component({
  selector: 'app-hospital-organ',
  templateUrl: './hospital-organ.component.html',
  styleUrls: ['./hospital-organ.component.scss']
})
export class HospitalOrganComponent implements OnInit {
  constructor(
    private router: Router,
  ){}
  
  displayedColumns: string[] = ['no', 'hospitalCode', 'hospitalName', 'organType', 'doctorName', 'actions'];
  dataSource = new MatTableDataSource<Organ>(ORGAN_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  start = true;
  cityAreaA: any[] = []; // 縣市資料
  city_area_b_list: any[] = []; // 區域資料

  ngOnInit() {
    this.start = true;
    this.dataSource.paginator = this.paginator;
    
    // 模擬獲取縣市數據
    this.cityAreaA = [
      { areaCode: 'TPE', areaName: '台北市' },
      { areaCode: 'NTP', areaName: '新北市' },
      { areaCode: 'TYC', areaName: '桃園市' },
      // 其他縣市...
    ];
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
}