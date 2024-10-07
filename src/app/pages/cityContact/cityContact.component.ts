import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { Router } from '@angular/router';

export interface CityContact {
  no: number;
  city: string;
  name: string;
  contactMethod: string;
}

const CITY_CONTACT_DATA: CityContact[] = [
  {no: 1, city: '台北市', name: '陳小姐', contactMethod: '電話：02-22222222'},
  {no: 2, city: '台中市', name: '吳小姐/陳先生', contactMethod: '電話：02-22222222 #1234, #1235'},
  {no: 3, city: '高雄市', name: '劉小姐', contactMethod: '電話：02-22222222'},

  // 其他數據...
];

@Component({
  selector: 'app-cityContact',
  templateUrl: './cityContact.component.html',
  styleUrls: ['./cityContact.component.scss']
})
export class CityContactComponent implements OnInit {
  constructor(
    private router: Router,
  ){}
  displayedColumns: string[] = ['no','city', 'name', 'contactMethod', 'actions'];
  dataSource = new MatTableDataSource<CityContact>(CITY_CONTACT_DATA);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  ngOnInit() {
    this.dataSource.paginator = this.paginator;
  }

  onSearch(): void {
    
  }

  editCityContact(cityContact: CityContact) {
    this.router.navigate(['/cityContactContent', cityContact.no]);
  }

  editPgroupReturn(){
    this.router.navigate(['/cityContact']);
  }

  addNavbar() {
    this.router.navigate(['/addCityContactContent', ]);
  }
}

