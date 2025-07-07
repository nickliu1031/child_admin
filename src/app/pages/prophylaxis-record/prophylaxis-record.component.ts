import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-prophylaxis-record',
  templateUrl: './prophylaxis-record.component.html',
  styleUrl: './prophylaxis-record.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProphylaxisRecordComponent {
  start = false;
  data: any[] = [];
  user_obj: any = {};

  test_query = {
    case_number: '11302110051',
    child_name: '王平敏',
    child_id: 'A123456789',
    child_birthday: '113/01/01',
  }

  test_data = [
    { no: '1', name: '劉OO', id: 'A123456789', age: '2', V1: true, V2: true, V3: true, V4: true, V5: false, V6: false },
  ]


  test_vKeys = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'];

  Form: any = this.fb.group({
    case_number: [''],
    child_name: [''],
    child_id: [''],
    child_birthday: [''],
  });



  constructor(
    private router: Router,
    private fb: FormBuilder,
    private authService: AuthService,
  ) {

    this.Form.patchValue(this.test_query);

  }

  ngOnInit() {
    this.start = true
    this.user_obj = this.authService.get_usr_obj();
    const ProcessUnit = this.user_obj['ProcessUnit'];
  }

  url_to_page(path: string) {
    this.router.navigate([path]);
    //console.log('Add_new');
  }

  onSubmit(){
    console.log('查詢最新資料',this.Form.value);
    alert('查詢最新資料');
  }

  onClear() {
    this.Form.reset();
    console.log('清除查詢條件');
  }
}
