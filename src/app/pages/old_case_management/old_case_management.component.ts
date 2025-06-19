import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { CityArea } from '../../../models/city-area.model';
import { LoadingService } from '../../providers/services/loading.service';
import { finalize } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';
import { ExportToExcelService } from '../../providers/services/json-to-excel.service';

@Component({
  selector: 'app-old_case_management',
  templateUrl: './old_case_management.component.html',
  styleUrls: ['./old_case_management.component.scss'],

})
export class OldCaseManagementComponent implements OnInit {
  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  data = [];

  match_hosp_code_list = [];
  reserve_status_list = [];
  ccase_status_list = [];
  case_kind = [];

  user_obj: any = {};

  // 下拉選項綁定的變數
  selectedCity = '0';
  selectedStatus = '0';
  selectedReason = '0';
  startDate: string = '';
  endDate: string = '';
  caseno: string = '';
  contact_tel: string = '';
  contact_email: string = '';
  parents_idno: string = '';
  mom_id: string = '';
  child_id: string = '';

  constructor(
    private router: Router,
    private commonApiService: CommonApiService,
    private commonService: CommonService,
    private parentApplyService: ParentApplyService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private esxportToExcelService: ExportToExcelService,
  ) { }

  start = false;

  //頁數切換功能
  pageSize = 10;  // 每頁顯示筆數
  currentPage = 1;  // 目前頁碼

  get totalPages() {
    return this.data.length > 0 ? Math.ceil(this.data.length / this.pageSize) : 1;
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  goToFirstPage() {
    this.currentPage = 1;  // 設定回到第1頁
  }

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }

  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();

      // 呼叫 getCityAreaA 獲取家長居住城市清單
      // this.commonApiService.getCityArea().subscribe(
      //   (data) => {
      //     this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
      //     this.cityAreaB = data.filter((options: any) => options.areaType === 'B');

      //     //this.form_item_init();
      //     this.form_change()
      //   },
      //   (error) => {
      //     console.error('Error fetching cityarea:', error);
      //   }
      // );
      // this.get_code_id('CONTACT_STATUS');
      // this.get_code_id('CASE_ACCEPT_LIST_STATUS');
      // this.get_code_id('CASE_KIND');
    });
  }

  // form_item_init() {
  //   const user = this.authService.get_usr_obj();
  //   this.Form.controls['city_area_a'].setValue(user.userCitycode);
  //   this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === user.userCitycode);
  // }

  // form_change() {
  //   this.Form.get('city_area_a').valueChanges.subscribe((option: any) => {
  //     this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
  //     this.Form.controls['city_area_b'].setValue(null)
  //   });

  //   //#region 家長媒合幼兒專責 醫療院所名稱
  //   this.Form.get('match_hosp_city_area_a').valueChanges.subscribe((option: any) => {
  //     this.match_hosp_city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
  //     this.Form.controls['match_hosp_city_area_b'].setValue(null);
  //     this.Form.controls['match_hosp_code'].setValue(null);
  //   });
  //   this.Form.get('match_hosp_city_area_b').valueChanges.subscribe((option: any) => {
  //     this.Form.controls['match_hosp_code'].setValue(null);
  //   });

  //   this.Form.get('match_hosp_city_area_a').valueChanges.subscribe((option: any) => {
  //     const match_hosp_city_area_a = this.Form.controls['match_hosp_city_area_a'].value;
  //     const match_hosp_city_area_b = this.Form.controls['match_hosp_city_area_b'].value;

  //     if (match_hosp_city_area_a && match_hosp_city_area_b) {
  //       this.search_match_hosp_code();
  //     }
  //   });

  //   this.Form.get('match_hosp_city_area_b').valueChanges.subscribe((option: any) => {
  //     const match_hosp_city_area_a = this.Form.controls['match_hosp_city_area_a'].value;
  //     const match_hosp_city_area_b = this.Form.controls['match_hosp_city_area_b'].value;

  //     if (match_hosp_city_area_a && match_hosp_city_area_b) {
  //       this.search_match_hosp_code();
  //     }
  //   });
  //   #endregion
  // }

  // regex = {
  //   clinc_code: /^[0-9]{1,5}$/,
  //   nurse_code: /^[a-zA-Z0-9]{1,20}$/,
  //   nurse_name: /^[\u4e00-\u9fa5]{1,50}$/,
  //   nurse_name_eng: /^[a-zA-Z0-9 ]{1,100}$/,
  //   older_first_age: /^[0-9]{1,3}$/
  // };

  // Form: any = this.formBuilder.group({
  //   city_area_a: [null],
  //   city_area_b: [null],
  //   match_hosp_city_area_a: [null],
  //   match_hosp_city_area_b: [null],
  //   match_hosp_code: [null],
  //   child_born_sdate: [''],
  //   child_born_edate: [''],
  //   application_status: [''],
  //   application_sdate: [''],
  //   application_edate: [''],
  //   reserve_status: [[]],
  //   ccase_status: [[]],
  //   caseno: [''],
  //   case_kind: [[]],
  //   contact_tel: [''],
  //   contact_email: [''],
  //   parents_idno: [''],
  //   mom_id: [''],
  //   child_id: [''],
  //   reason_query: [''],
  // });
  Form: any = this.formBuilder.group({
    OldCaseID: [''],           // 案件編號
    BirthDay: [''],            // 幼兒出生日期
    ContactName: [''],        // 聯絡人姓名
    ContactIdno: [''],        // 聯絡人身分證
    contact_tel: [''],        // 聯絡人電話
    Kidmontherid: [''],        // 母親身分證
    KidName: [''],               // 幼兒姓名
    KidId: [''],               // 幼兒身分證
    Parity: [null],           // 是否為多胞胎（1=否、2=是）
    ParityNum: [null],         // 胎次
    KidsHopsCode: [''],        // 醫療院所代碼
    KidsDoctorCode: [''],      // 醫師代碼
    AcceptedCase: [null],     // 已收案
    ClosedCase: [null],       // 已結案
    CreateDT: [''],           // 申請日期
  });


  // city_area_b_list: any = [];
  // match_hosp_city_area_b_list: any = [];

  // get_code_id(code_id: string) {
  //   const data_import = {
  //     CODE_ID: code_id,
  //   };

  //   this.commonApiService.get_code_id(data_import).subscribe(
  //     (response: any) => {
  //       const list = response.map((option: any) => {
  //         return {
  //           'name': option.codeDtlDesc,
  //           'value': option.codeNo,
  //         }
  //       });
  //       if (code_id === 'CONTACT_STATUS') {
  //         this.reserve_status_list = list;
  //       } else if (code_id === 'CASE_ACCEPT_LIST_STATUS') {
  //         this.ccase_status_list = list;
  //       } else if (code_id === 'CASE_KIND') {
  //         this.case_kind = list;
  //       }
  //     },
  //     (error) => {
  //       console.error('查詢失敗:', error);
  //     }
  //   );
  // }

  onSearch(): void {
    const form_values = this.Form.getRawValue();
    // form_values['ProcessUnit'] = this.user_obj['ProcessUnit'];

    this.loadingService.OpenLoading();
    this.parentApplyService.findOldCase(form_values).pipe(
      finalize(() => {
        this.loadingService.CloseLoading();
      })
    ).subscribe(
      (response: any) => {
        if (response?.success) {
          this.data = response.object || [];
        } else {
          this.data = [];
          alert(response.message || '查無資料');
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  // search_match_hosp_code() {
  //   const data_import = {
  //     cityCode: this.Form.controls['match_hosp_city_area_a'].value,
  //     areaCode: this.Form.controls['match_hosp_city_area_b'].value,
  //     roleCode: this.Form.controls['match_hosp_role_code']?.value ?? '2'
  //   };

  //   this.commonApiService.get_hosp_list(data_import).subscribe(
  //     (response: any) => {
  //       this.match_hosp_code_list = response; // 將查詢結果賦值到 data 中，顯示在表格內
  //     },
  //     (error) => {
  //       console.error('查詢失敗:', error);
  //     }
  //   );
  // }

  toggleSelectAll(event: any) {
    const checked = event.target.checked;

    this.data.forEach((item: any) => {
      item.selected = checked;
    });
  }

  exportData() {
    this.loadingService.OpenLoading();

    // 定義前三列固定值
    const fixedRows = [
      {
        '欄位名稱': '填寫注意事項\n(不可刪除)',
        '幼兒姓名': '必填',
        '幼兒暫無身分證字號': '選填；如果無身份證字號填1；如有身份證字號則空白',
        '幼兒身分證字號': '必填',
        '性別': '必填；男填1，女填2',
        '是否為多胞胎': '必填；否填1，是填2',
        '同胎次序': '是否為多胞胎填2者必填；多胞胎中第1胎填1，以此類推，最多為第3胎次',
        '出生日期': '必填\n使用民國年，格式如範例YYY/MM/DD。\n月份與日期若為個位數須補0',
        '收案日期': '必填\n使用民國年，格式如範例YYY/MM/DD。\n月份與日期若為個位數須補0',
        '聯絡人姓名': '必填',
        '聯絡人身分證字號': '必填',
        '關係': '必填；母填1，父填2，(外)祖父母填3，其他監護人填4，主責社工填5，其他填6',
        '關係說明': '關係填4、6者必填',
        '聯絡電話': '必填，手機及市話擇一，格式請依範例',
        '聯絡地址(縣市)': '必填，\n※ㄊㄞˊ 字眼應使用[臺]',
        '聯絡地址(區域)': '必填，\n※ㄊㄞˊ 字眼應使用[臺]',
        '聯絡地址(郵遞區號)': '必填',
        '聯絡地址': '必填',
        '父親資料': '可後補；同家長資料填1，另外填寫填2，因特殊原因無法取得填3',
        '父親姓名': '父親資料填2者必填',
        '父親身分證字號': '父親資料填2者必填',
        '無法取得父親資料之原因': '父親資料填3者必填',
        '母親資料': '可後補；同家長資料填1，另外填寫填2，因特殊原因無法取得填3',
        '母親姓名': '母親資料填2者必填',
        '母親身分證字號': '母親資料填2者必填',
        '無法取得母親資料之原因': '母親資料填3者必填',
        '轉介院所醫事機構代碼': '非必填',
        '轉介院所醫師姓名': '非必填',
        // '國籍': '必填；本國籍填1，非本國籍填2',
        // '非本國籍之說明': '國籍填2者必填',
        '幼兒醫療史或健康相關說明': '非必填'
      },
      {
        '欄位名稱': '填寫範例\n(不可刪除)',
        '幼兒姓名': '王小明',
        '幼兒暫無身分證字號': '',
        '幼兒身分證字號': 'L123456789',
        '性別': '1',
        '是否為多胞胎': '2',
        '同胎次序': '1',
        '出生日期': '109/01/01',
        '收案日期': '',
        '聯絡人姓名': '王大明',
        '聯絡人身分證字號': 'M123456789',
        '關係': '2',
        '關係說明': '',
        '聯絡電話': '0912345678或04-12345678',
        '聯絡地址(縣市)': '臺中市',
        '聯絡地址(區域)': '北屯區',
        '聯絡地址(郵遞區號)': '40666',
        '聯絡地址': '明德里進化路123巷13弄200號9樓',
        '父親資料': '',
        '父親姓名': '',
        '父親身分證字號': '',
        '無法取得父親資料之原因': '',
        '母親資料': '2',
        '母親姓名': '黃大美',
        '母親身分證字號': 'O123456789',
        '無法取得母親資料之原因': '',
        '轉介院所醫事機構代碼': '',
        '轉介院所醫師姓名': '',
        '幼兒醫療史或健康相關說明': ''
      }
    ];

    const selectedData = this.data
      .filter((item: any) => item.selected)
      .map((item: any) => {
        // 找到對應的縣市名稱
        const cityName = this.cityAreaA.find(
          city => city.areaCode === item.LivingCityCode
        )?.areaName || '';

        // 找到對應的地區名稱
        const areaName = this.cityAreaB.find(
          area => area.areaCode === item.LivingAreaCode
        )?.areaName || '';

        return {
          '幼兒姓名': item.ChildName,
          '幼兒暫無身分證字號': item.ChildIdno === '' ? '1' : '',
          '幼兒身分證字號': item.ChildIdno,
          '性別': item.ChildSex,
          '是否為多胞胎': item.Parity,
          '同胎次序': item.Parity_num === 0 ? '' : item.Parity_num,
          '出生日期': item.KidsBD ? this.formatToTWDate(item.KidsBD) : '',
          '收案日期': '',
          '聯絡人姓名': item.ContactName,
          '聯絡人身分證字號': item.ContactIdno,
          '關係': item.Relation,
          '關係說明': '',
          '聯絡電話': item.ContactTel,
          '聯絡地址(縣市)': cityName,
          '聯絡地址(區域)': areaName,
          '聯絡地址(郵遞區號)': item.LivingAdressZip === null ? '' : item.LivingAdressZip,
          '聯絡地址': item.LivingAdress,
          '父親資料': item.Relation === '2' ? '1' : '2',
          '父親姓名': item.Relation === '2' ? item.ContactName : '',
          '父親身分證字號': item.Relation === '2' ? item.ContactIdno : '',
          '無法取得父親資料之原因': '',
          '母親資料': item.Relation === '1' ? '1' : '2',
          '母親姓名': item.Relation === '1' ? item.ContactName : '',
          '母親身分證字號': item.MomIdno,
          '無法取得母親資料之原因': '',
          '轉介院所醫事機構代碼': '',
          '轉介院所醫師姓名': '',
          '幼兒醫療史或健康相關說明': ''
        };
      });

    if (selectedData.length <= 0) {
      this.loadingService.CloseLoading();
      return;
    }

    // 合併固定值與動態資料
    const exportData = [...fixedRows, ...selectedData];

    this.esxportToExcelService.exportToExcel(exportData, this.commonService.getTodayDate('yyyy/mm/dd'));

    this.loadingService.CloseLoading();
  }

  FromClear() {
    this.Form.reset();
    this.data = [];
  }

  // FromClear() {
  //   // 重置整個表單
  //   this.Form.reset();

  //   // 重新設定 city_area_a 的值
  //   this.Form.patchValue({
  //     city_area_a: null,
  //     city_area_b: null,
  //     match_hosp_city_area_a: null,
  //     match_hosp_city_area_b: null,
  //     match_hosp_code: null,
  //     child_born_sdate: '',
  //     child_born_edate: '',
  //     application_status: '',
  //     application_sdate: '',
  //     application_edate: '',
  //     reserve_status: [],
  //     ccase_status: [],
  //     caseno: '',
  //     case_kind: [],
  //     contact_tel: '',
  //     contact_email: '',
  //     parents_idno: '',
  //     mom_id: '',
  //     child_id: '',
  //     reason_query: ''
  //   });

  //   // 清空相關的列表
  //   this.match_hosp_code_list = [];

  //   // 清空搜尋結果
  //   this.data = [];
  // }

  nav(item: any) {
    const ContacCaseNO = item.ContacCaseNO;
    const CaseVerifyCode = item.CaseVerifyCode;
    const obj = {
      ContacCaseNO: ContacCaseNO,
      CaseVerifyCode: CaseVerifyCode
    }
    this.router.navigate(['/parentsApplyContentAdmin/' + ContacCaseNO], { state: obj });
  }

  formatToTWDate(dateStr: string): string {
    const date = new Date(dateStr);
    const year = date.getFullYear() - 1911; // 轉換成民國年
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // 月份補0
    const day = date.getDate().toString().padStart(2, '0'); // 日期補0

    return `${year}/${month}/${day}`;
  }
}
