import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';

@Component({
  selector: 'app-case-view-list',
  templateUrl: './case-view-list.component.html',
  styleUrl: './case-view-list.component.scss',
})
export class CaseViewListComponent {
  start = true;

  //測試資料
  view_list = [
    { no: '1', view_date: '2023/01/02', view_hosp: '測試用機構院所', view_person: '林測試', next_view_date: '', create_date: '2023/01/12' },
    { no: '2', view_date: '2023/07/26', view_hosp: '測試用機構院所', view_person: '林測試', next_view_date: '', create_date: '2023/07/29' },
  ]



  constructor(
    private router: Router,
    private commonApiService: CommonApiService,
    private formBuilder: FormBuilder,
    private route: ActivatedRoute
  ) {

    //改名字的後兩字
    this.view_list.forEach(item => {
      item.view_person = item.view_person.slice(0, -2) + 'OO'
    })


  }



  ngOnInit() {

  }

  url_to_page(path: string) {
    this.router.navigate([path]);
    //console.log('Add_new');
  }

  onAdd(path: string){
    this.router.navigate([path]);
    //console.log('Add_new');
    alert('新增');
  }
}
