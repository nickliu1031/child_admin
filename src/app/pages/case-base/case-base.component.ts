import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';


@Component({
  selector: 'app-case-base',
  templateUrl: './case-base.component.html',
  styleUrl: './case-base.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CaseBaseComponent {
  start = true;
  // #region測試資料
  referral_list = [
    { No: '1', circular_date: '2023/01/02', circular_city: '台北市', circular_hosp: '台大兒童醫院', circular_person: '林測試', create_date: '2023/01/12' },
    { No: '2', circular_date: '2023/07/26', circular_city: '嘉義市', circular_hosp: '嘉義基督教醫院', circular_person: '林測試', create_date: '2023/07/29' },
  ];

  test_referral_case =
    {
      case_id: '11302110051', child_name: '王平敏', child_id: 'W201120399', child_birthday: '113/01/01', referral_date: '113/12/01',
      father_name: '王爸爸', father_id: 'W123666585', father_phone: '0988-666123',
      mother_name: '王媽媽', mother_id: 'H223666585', mother_phone: '0922-888168'
    };

  test_case_status = [
    { case_text: '已收案待審查', case_value: '1' },
    { case_text: '審查通過', case_value: '2' },
    { case_text: '審查不通過', case_value: '3' },
    { case_text: '重新送審', case_value: '4' },
    { case_text: '已結案', case_value: '5' },
    { case_text: '未結案', case_value: '6' },
    { case_text: '待更新', case_value: '7' }
  ]
  //endregion

  //各縣市
  cityAreaA: any[] = [];
  cityAreaB: any[] = [];

  user_obj: any = {};

  case_admitting_facility: string = '';
  match_hosp_code_list: any = [];
  city_area_b_list: any = [];
  now_city_area_b_list: any[] = [];
  reserve_status_list = [];
  case_status_list = [];

  Form: any = this.formBuilder.group({
    born_city_area: this.formBuilder.group({
      city_code: [''],
      area_code: [''],
      city_road: [''],
    }),
    now_live_city_area: this.formBuilder.group({
      city_code: [''],
      area_code: [''],
      city_road: [''],
    }),
    Case_Admitting_Facility: [''],
    same_address: [false],
    referral_case: this.formBuilder.group({
      case_id: [''],
      child_name: [''],
      child_id: [''],
      child_birthday: [''],
      referral_date: [''],
      father_name: [''],
      father_id: [''],
      father_phone: [''],
      mother_name: [''],
      mother_id: [''],
      mother_phone: [''],
    }),
    case_status: this.formBuilder.group({
      case_value: [''],
      case_text: ['']
    })
  });

  constructor(
    private appInitializationService: AppInitializationService,
    private router: Router,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private route: ActivatedRoute
  ) {

    //改名字的後兩字
    this.referral_list.forEach(item => {
      item.circular_person = item.circular_person.slice(0, -2) + 'OO'
    })

    this.Form.patchValue({
      referral_case: this.test_referral_case,
      Case_Admitting_Facility: '(0987654321)測試用機構院所',
      //Case_Admitting_Facility: this.case_admitting_facility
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


      this.Form.get('case_status.case_value')?.valueChanges.subscribe((val: string) => {
        const match = this.test_case_status.find(i => i.case_value === val);
        if (match) {
          this.Form.get('case_status')?.patchValue(
            { case_text: match.case_text },
            { emitEvent: false }  // 防止 valueChanges 被無限觸發
          );
        }
      });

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

          //加入監聽：live_city = city_area_b + city_area_detail
          const cityAreaGroup = this.Form.get('born_city_area') as FormGroup;
          cityAreaGroup.get('city_area_b')?.valueChanges.subscribe(() => this.updateLiveCity());
          cityAreaGroup.get('city_area_detail')?.valueChanges.subscribe(() => this.updateLiveCity());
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

  //#region 同戶籍地址
  same_address(event: Event) {
    const check = (event.target as HTMLInputElement).checked;
    // const same = this.Form.get('same_address')?.value;
    const born = this.Form.get('born_city_area')?.value;
    const now = this.Form.get('now_live_city_area') as FormGroup;

    if (check) {
      now.patchValue({
        city_code: born.city_code,
        area_code: born.area_code,
        city_road: born.city_road,
      });

      this.now_city_area_b_list = this.city_area_b_list;
    } else {
      now.patchValue({
        city_code: '',
        area_code: '',
        city_road: '',
      });
      this.now_city_area_b_list = [];
    }
  }
  //#endregion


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
          this.case_status_list = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }
  //#endregion

  //#region戶籍過濾區功能
  form_change() {
    const cityGroup = this.Form.get('born_city_area') as FormGroup;
    cityGroup.get('city_code')?.valueChanges.subscribe((selectedCityCode: any) => {
      this.city_area_b_list = this.cityAreaB.filter((area: any) => area.areaCode.slice(0, 2) === selectedCityCode);  //用一個新的陣列儲存塞選過後的資料
      cityGroup.get('area_code')?.setValue('');
    });
  }

  //過濾區功能 現居地
  form_change_now() {
    const nowLiveGroup = this.Form.get('now_live_city_area') as FormGroup;
    nowLiveGroup.get('city_code')?.valueChanges.subscribe((selectedCityCode: any) => {
      if (selectedCityCode) {
        this.now_city_area_b_list = this.cityAreaB.filter((area: any) =>
          area.areaCode.slice(0, 2) === selectedCityCode.toString().slice(0, 2)
        );
      } else {
        this.now_city_area_b_list = [];
      }
      // 清除現居住區域的選擇
      nowLiveGroup.get('area_code')?.setValue('');
    });
  }
  //#endregion

  //#region合併
  updateLiveCity() {
    const cityAreaGroup = this.Form.get('city_area') as FormGroup;
    const areaB = cityAreaGroup.get('city_area_b')?.value || '';
    const detail = cityAreaGroup.get('city_area_detail')?.value || '';
    const liveCity = areaB + detail;

    cityAreaGroup.get('live_city')?.setValue(liveCity, { emitEvent: false });
  }
  //#endregion

  //#region表單提交
  onSubmit() {
    console.log('提交表單', this.Form.value);
    alert('提交表單');
  }

  //#region清除表單
  onClear() {
    this.Form.reset({
      born_city_area: {
        city_code: '',
        area_code: '',
        city_road: ''
      },
      now_live_city_area: {
        city_code: '',
        area_code: '',
        city_road: ''
      },
      Case_Admitting_Facility: '',
      same_address: false,
      referral_case: {
        case_id: '',
        child_name: '',
        child_id: '',
        child_birthday: '',
        referral_date: '',
        father_name: '',
        father_id: '',
        father_phone: '',
        mother_name: '',
        mother_id: '',
        mother_phone: ''
      },
      case_status: {
        case_value: '',
        case_text: ''
      }
    });
    alert('清除表單');
  }

  //#endregion
}
