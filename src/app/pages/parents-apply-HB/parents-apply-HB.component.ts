import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonApiService } from '../../providers/services/common-api.service';
import { ParentApplyService } from '../../providers/services/parent-apply.service'; 
import { CityArea } from '../../../models/city-area.model';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';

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

@Component({
  selector: 'app-parents-apply-HB',
  templateUrl: './parents-apply-HB.component.html',
  styleUrls: ['./parents-apply-HB.component.scss'],
  
})
export class ParentsApplyHBComponent implements OnInit {
  cityAreaA: CityArea[] = [];
  data = []; 
  displayedColumns: string[] = ['index', 'contacCaseNO', 'contactName', 'kidsBD', 'kidsHopsName', 'createDT', 'contactStatusDesc','actions'];
  dataSource = new MatTableDataSource<any>(this.data);
  @ViewChild(MatPaginator) paginator!: MatPaginator;



  // 下拉選項綁定的變數
  selectedCity = '0';
  selectedStatus = '0';
  selectedReason = '0';
  startDate: string = '';
  endDate: string = '';
  caseno: string = '';

  constructor(private commonApiService: CommonApiService,private parentApplyService: ParentApplyService,private router: Router) {}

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

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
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
        this.dataSource.data = this.data;
        },
        (error) => {
          console.error('查詢失敗:', error);
        }
      ); 

  // data = [
  //   {
  //     name: '王小明',
  //     birthDate: '2023/08/26',
  //     kindergartenName: '臺北市立聯合醫院',
  //     formDate: '2024/10/26',
  //     healthCalendarClass: '',
  //     closeDate: '2024/10/30',
  //     status: '完成',
  //   },
  //   {
  //     name: '張大華',
  //     birthDate: '2023/06/23',
  //     kindergartenName: '禾馨婦產科診所',
  //     formDate: '2023/09/20',
  //     healthCalendarClass: '小禾馨民權小兒專科診所',
  //     closeDate: '2023/09/30',
  //     status: '衛生局已轉分派通知院所',
  //   },
  // ];
    }

    editParentsApply(parentsApply: any) {
      console.log(parentsApply);
      this.router.navigate(['/parentsApplyContentHB', parentsApply.Sno]);
    }
}
