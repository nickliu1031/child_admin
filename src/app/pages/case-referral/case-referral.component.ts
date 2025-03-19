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
  
  constructor(
    private router: Router,
    private commonApiService: CommonApiService,
    private formBuilder: FormBuilder,
    private route: ActivatedRoute
  ) {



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
