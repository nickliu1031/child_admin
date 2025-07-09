import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';
import { MatDialogRef } from '@angular/material/dialog';



@Component({
  selector: 'app-case-mgmt',
  templateUrl: './case-mgmt.component.html',
  styleUrl: './case-mgmt.component.scss',
})
export class CaseMgmtComponent {

  start = true;


  // #region測試資料
  referral_list = [
    { No: '1', circular_date: '2023/01/02', circular_city: '台北市', circular_hosp: '台大兒童醫院', circular_person: '林測試', create_date: '2023/01/12' },
    { No: '2', circular_date: '2023/07/26', circular_city: '嘉義市', circular_hosp: '嘉義基督教醫院', circular_person: '林測試', create_date: '2023/07/29' },
  ];

  test_referral_case =
    {
      child_name: '王平敏', child_id: 'W201120399', child_birthday: '', referral_date: '',
      father_name: '王爸爸', father_id: 'W123666585', father_phone: '0988-666123',
      mother_name: '王媽媽', mother_id: 'H223666585', mother_phone: '0922-888168'
    }

  //endregion

  //各縣市
  cityAreaA: any[] = [];
  cityAreaB: any[] = [];

  user_obj: any = {};

  match_hosp_code_list: any = [];
  city_area_b_list: any = [];
  now_city_area_b_list: any[] = [];
  reserve_status_list = [];
  ccase_status_list = [];

  Form: any = this.formBuilder.group({
    city_area_a: [''],
    city_area_b: [''],
    now_city_area_a: [''],
    now_city_area_b: [''],
    referral_case: this.formBuilder.group({
      child_name: [''],
      child_id: [''],
      child_birthday: [''],
      referral_date: [''],
      father_name: [''],
      father_id: [''],
      father_phone: [''],
      mother_name: [''],
      mother_id: [''],
      mother_phone: ['']
    })
  });


  //表單醫療或社福需求項目
  table_contain = [
    {
      // checkbox: false,
      title: '管理方式(可複選)',
      contain: [
        { text: '門診', checkbox: true, input: false },
        { text: '電話', checkbox: true, input: false },
        { text: '簡訊', checkbox: true, input: false },
        { text: '多媒體', checkbox: true, input: false },
        { text: '其他：', checkbox: true, input: true }
      ]
    },
    {
      title: '管理日期',
      contain: [
        { text: '', date: true }
      ]
    },
    {
      title: '備註',
      contain: [
        { text: '', remark: true }
      ]
    },
  ];

  constructor(
    private appInitializationService: AppInitializationService,
    private router: Router,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private dialogRef: MatDialogRef<CaseMgmtComponent>
  ) {

    //改名字的後兩字
    this.referral_list.forEach(item => {
      item.circular_person = item.circular_person.slice(0, -2) + 'OO'
    })

    this.Form.patchValue({
      referral_case: this.test_referral_case
    })

  }

  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();
      this.match_hosp_code_list = [{
        OrganCode: this.user_obj['userHospcode'],
        OrganName: this.user_obj['userHospsName'],
      }]

      // 呼叫 getCityAreaA 獲取家長居住城市清單
      this.commonApiService.getCityArea().subscribe(
        (data) => {
          this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
          this.cityAreaB = data.filter((options: any) => options.areaType === 'B');

          //初始先設定全部
          this.city_area_b_list = [...this.cityAreaB];
          this.now_city_area_b_list = [...this.cityAreaB];
          //設定兩組監聽
          this.form_change();
          this.form_change_now();
        },
        (error) => {
          console.error('Error fetching cityarea:', error);
        }
      );

      // 獲取選項清單
      this.get_code_id('CONTACT_STATUS');
      this.get_code_id('CASE_ACCEPT_LIST_STATUS');
    });
  }

  url_to_page(path: string) {
    this.router.navigate([path]);
    // console.log('Add_new');
    // alert('新增');
  }

  onAdd(path: string) {
    this.router.navigate([path]);
    // console.log('Add_new');
    alert('新增');
  }

  onClose(): void {
    this.dialogRef.close();
  }

  // #region api
  //抓市區資料
  async get_city_area_code() {
    return new Promise((resolve, reject) => {
      this.commonApiService.getCityArea().subscribe(
        (data) => {
          this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
          this.cityAreaB = data.filter((options: any) => options.areaType === 'B');  //先塞資料進去cityB
          resolve('');
        },
        (error) => {
          console.error('CityArea search error:', error);
          resolve('');
        }
      );
    })
  }

  get_code_id(code_id: string) {
    const data_import = {
      CODE_ID: code_id,
    };

    this.commonApiService.get_code_id(data_import).subscribe(
      (response: any) => {
        const list = response.map((option: any) => {
          return {
            'name': option.codeDtlDesc,
            'value': option.codeNo,
          }
        });
        if (code_id === 'CONTACT_STATUS') {
          this.reserve_status_list = list;
        } else if (code_id === 'CASE_ACCEPT_LIST_STATUS') {
          this.ccase_status_list = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }
  //#endregion

  //#region 過濾區功能
  //戶籍過濾區功能
  form_change() {
    this.Form.get('city_area_a').valueChanges.subscribe((selectedCityCode: any) => {
      this.city_area_b_list = this.cityAreaB.filter((area: any) => area.areaCode.slice(0, 2) === selectedCityCode);  //用一個新的陣列儲存塞選過後的資料
      this.Form.controls['city_area_b'].setValue('');
    });
  }

  //過濾區功能 現居地
  form_change_now() {
    this.Form.get('now_city_area_a').valueChanges.subscribe((selectedCityCode: any) => {
      if (selectedCityCode) {
        this.now_city_area_b_list = this.cityAreaB.filter((area: any) =>
          area.areaCode.slice(0, 2) === selectedCityCode.toString().slice(0, 2)
        );
      } else {
        this.now_city_area_b_list = [];
      }
      // 清除現居住區域的選擇
      this.Form.controls['now_city_area_b'].setValue('');
    });
  }
  //#endregion



}
