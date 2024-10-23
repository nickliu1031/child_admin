import { Component, OnInit } from '@angular/core';
import { CommonApiService } from '../../providers/services/common-api.service';
import { ParentApplyService } from '../../providers/services/parent-apply.service'; 
import { CityArea } from '../../../models/city-area.model';
//import * as XLSX from 'xlsx';

interface TreeNode<T> {
  data: T;
  children?: TreeNode<T>[];
  expanded?: boolean;
}

interface FSEntry {
  name: string;
  size: string;
  kind: string;
  items?: number;
}

interface CaseItem {
  ContacCaseNO: string;
  ContactName: string;
  KidsBD: Date;
  KidsHopsName: string;
  CreateDT: Date;
  TransferHospsName: string;
  TransferHospsDT: Date;
  ContactStatusDesc: string;
  selected: boolean; // 新增的選擇屬性
}

@Component({
  selector: 'app-parents-apply',
  templateUrl: './parents-apply.component.html',
  styleUrls: ['./parents-apply.component.scss'],
  
})
export class ParentsApplyComponent implements OnInit {
  cityAreaA: CityArea[] = [];
  //data = []; 
  data = [
    {
      ContacCaseNO: '241010P2303003',
      ContactName: '王平敏',
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      CreateDT: new Date('2023-10-10'), // 建立日期
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsDT: new Date('2023-10-12'), // 轉院日期
      ContactStatusDesc: '已完成', // 狀態描述
      selected: false
    },
    {
      ContacCaseNO: '241010P2303004',
      ContactName: '李小華',
      KidsBD: new Date('2021-02-20'),
      KidsHopsName: 'OO診所',
      CreateDT: new Date('2023-09-25'),
      TransferHospsName: '新光醫院',
      TransferHospsDT: new Date('2023-09-28'),
      ContactStatusDesc: '待處理',
      selected: false
    },
    {
      ContacCaseNO: '241010P2303005',
      ContactName: '張美麗',
      KidsBD: new Date('2019-11-05'),
      KidsHopsName: 'OO診所',
      CreateDT: new Date('2023-10-05'),
      TransferHospsName: '榮總醫院',
      TransferHospsDT: new Date('2023-10-08'),
      ContactStatusDesc: '轉診中',
      selected: false
    }
  ];

  toggleSelectAll(event: any) {
    const checked = event.target.checked;
    this.data.forEach(item => (item.selected = checked));
  }

  // 下拉選項綁定的變數
  selectedCity = '0';
  selectedStatus = '0';
  selectedReason = '0';
  startDate: string = '';
  endDate: string = '';
  caseno: string = '';

  constructor(private commonApiService: CommonApiService,private parentApplyService: ParentApplyService) {}

  ngOnInit(): void {
    // 呼叫 getCityAreaA 獲取家長居住城市清單
    this.commonApiService.getCityArea().subscribe(
      (data) => {
        this.cityAreaA = data;
      },
      (error) => {
        console.error('Error fetching cityarea:', error);
      }
    );

  }


  onSearch(): void {
    // 若某些條件為 0 或者 null，表示不納入篩選條件
    const searchParams: any = {
      LivingAreaCode: this.selectedCity !== '0' ? this.selectedCity : null,
      ContactStatus: this.selectedStatus !== '0' ? this.selectedStatus : null,
      CloseReason: this.selectedReason !== '0' ? this.selectedReason : null,
      startDate: this.startDate ? this.startDate : null,
      endDate: this.endDate ? this.endDate : null,
      caseno: this.caseno ? this.caseno : null

    };

    // 呼叫 API 進行查詢
    this.parentApplyService.search(searchParams).subscribe(
      (response: any) => {
        this.data = response; // 將查詢結果賦值到 data 中，顯示在表格內
        },
        (error) => {
          console.error('查詢失敗:', error);
        }
      ); 

  
    }

    // exportSelectedToExcel() {
    //   const selectedData = this.data
    //     .filter(item => item.selected)
    //     .map(item => ({
    //       案件編號: item.ContacCaseNO,
    //       家長聯絡姓名: item.ContactName,
    //       幼兒出生日期: item.KidsBD,
    //       家長選擇加入幼專院所名稱: item.KidsHopsName,
    //       填表日期: item.CreateDT,
    //       衛生局轉派通知幼專院所名稱: item.TransferHospsName,
    //       結案日期: item.TransferHospsDT,
    //       處理狀態: item.ContactStatusDesc
    //     }));
  
    //   if (selectedData.length === 0) {
    //     alert('請選擇要匯出的資料');
    //     return;
    //   }
  
    //   const worksheet: XLSX.IWorkSheet = XLSX.utils.aoa_to_sheet(selectedData);
    //   const workbook: XLSX.IWorkBook = {
    //     SheetNames: ['選擇資料'],
    //     Sheets: { '選擇資料': worksheet },
    //     Props: {} 
    //   };
  
    //   XLSX.writeFile(workbook, 'data.xlsx');
    // }
}
