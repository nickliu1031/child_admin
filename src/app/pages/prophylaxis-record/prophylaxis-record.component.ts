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

  test_data = [
    { no: '1', name: '劉OO', id: 'A123456789', age: '2', V1: true, V2: true, V3: true, V4: true, V5: false, V6: false },
  ]


  test_vKeys = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'];

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private authService: AuthService,
  ) {

  }

  ngOnInit() {
    this.start = true
    this.user_obj = this.authService.get_usr_obj();
    const ProcessUnit = this.user_obj['ProcessUnit'];
  }

  url_to_page(path: string) {
    this.router.navigate([path]);
    console.log('Add_new');
  }
}
