import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';
import { MatDialogRef } from '@angular/material/dialog';



@Component({
  selector: 'app-case-referral',
  templateUrl: './case-referral.component.html',
  styleUrl: './case-referral.component.scss',
})
export class CaseReferralComponent {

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
      title: [
        { text: '牙齒塗氟', checkbox: false },
      ],
      contain: [
        { text: '轉介至牙科院所，診所/醫院名稱：', input: true }
      ],
      date: [
        { text: '2025/01/11', date: true }
      ],
      remark: [
        { text: '', remark: true }
      ]
    },
    {
      title: [
        { text: '新生兒延長性黃疸', checkbox: false },
        { text: '出生後6個月停止追蹤', checkbox: true },
      ],
      contain: [
        { text: '直接膽紅素(D-bil)：', input: true },
        { text: '直接(D-bil)/總膽紅素(T-bil)比值：', input: true },
        { text: '轉介至：' },
        { text: '檢測之醫事檢驗所，名稱：', checkbox: true, input: true },
        { text: '檢測之醫療院所或兒童胃腸肝膽科門診，院所/院所名稱：', checkbox: true, input: true },
        { text: '自行檢測：', checkbox: true, input: true }
      ],
      date: [
        { text: '2025/03/12', date: true }
      ],
      remark: [
        { text: '', remark: true }
      ]
    },
    {
      title: [
        { text: '疑似發展遲緩', checkbox: false },
      ],
      contain: [
        { text: '通報至 <a href="https://system.sfaa.gov.tw/cecm/" target="_blank">【發展遲緩兒童通報暨個案管理服務網】</a>', input: false }
      ],
      date: [
        { text: '2025/06/20', date: true }
      ],
      remark: [
        { text: '', remark: true }
      ]
    },
    {
      title: [
        { text: '疑似脆弱家庭或無法聯繫', checkbox: true },
        { text: '疑似不當對待、疏忽', checkbox: true },
      ],
      contain: [
        { text: '通報至 <a href="https://ecare.mohw.gov.tw/" target="_blank">【社會安全網-關懷e起來】</a>', input: false },
        { text: '案件編號：', checkbox: false, input: true }
      ],
      date: [
        { text: '2024/12/20', date: true }
      ],
      remark: [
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
    private dialogRef: MatDialogRef<CaseReferralComponent>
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

  onSave() {
    // this.router.navigate([path]);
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
