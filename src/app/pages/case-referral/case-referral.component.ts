import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';


@Component({
  selector: 'app-case-referral',
  templateUrl: './case-referral.component.html',
  styleUrl: './case-referral.component.scss',
})
export class CaseReferralComponent {

  start = true;

  //測試資料
  referral_list = [
    {No : '1' , circular_date : '2023/01/02' , circular_city : '台北市' , circular_hosp:'台大兒童醫院' , circular_person : '林測試' , create_date : '2023/01/12'},
    {No : '2' , circular_date : '2023/07/26' , circular_city : '嘉義市' , circular_hosp:'嘉義基督教醫院' , circular_person : '林測試' , create_date : '2023/07/29'},
  ];

  constructor(
    private router: Router,
    private commonApiService: CommonApiService,
    private formBuilder: FormBuilder,
    private route: ActivatedRoute
  ) {

    //改名字的後兩字
    this.referral_list.forEach(item => {
      item.circular_person = item.circular_person.slice(0, -2) + 'OO'
    })

  }


  url_to_page(path: string) {
    this.router.navigate([path]);
    console.log('Add_new');
    alert('新增');
  }

  onAdd(path: string){
    this.router.navigate([path]);
    console.log('Add_new');
    alert('新增');
  }
}
