import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
import { AuthService } from '../../pages/auth/auth.service';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { CityArea } from '../../../models/city-area.model';
import { TaiwanIDValidators } from '../../providers/validators/taiwan-id.validator';
import { ExportToExcelService } from '../../providers/services/json-to-excel.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { LoadingService } from '../../providers/services/loading.service';
import { CacheAware } from '../../cache-aware'
import { AccountService } from '../../providers/services/account.service'
import { ChildCaseService } from '../../providers/services/child-case.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-parents-apply',
  templateUrl: './parents-apply.component.html',
  styleUrls: ['./parents-apply.component.scss'],

})
export class ParentsApplyComponent implements OnInit, CacheAware {
  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  start = false;

  data: any = [];
  match_hosp_code_list: any = [];
  reserve_status_list = [];
  ccase_status_list = [];

  city_area_b_list: any = [];
  match_hosp_city_area_b_list: any = [];

  // 下拉選項綁定的變數
  selectedCity = '0';
  selectedStatus = '0';
  selectedReason = '0';
  startDate: string = '';
  endDate: string = '';
  caseno: string = '';
  roleType: string = '';

  dbdoctor: any = {};
  user_obj: any = {};
  doctor_list: any[] = [];

  constructor(
    private appInitializationService: AppInitializationService,
    private router: Router,
    private authService: AuthService,
    private commonApiService: CommonApiService,
    private commonService: CommonService,
    private parentApplyService: ParentApplyService,
    private loadingService: LoadingService,
    private formBuilder: FormBuilder,
    private esxportToExcelService: ExportToExcelService,
    private childCaseService: ChildCaseService,
    private accountService: AccountService,
  ) { }

  //#region 初始化
  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();
      this.roleType = this.user_obj.role_type;
      this.dbdoctor = this.accountService.getBdDoctor();

      // 取得資料
      this.get_city();
      await this.getBindingDoctor();

      // // 初始化綁定醫師
      // if (this.dbdoctor) {
      //   this.Form.get('switchdoctor')?.setValue(this.dbdoctor.docAccountId);
      // }

      // 初始化綁定醫師
      if (this.dbdoctor) {
        this.Form.get('switchdoctor')?.setValue(this.dbdoctor.docAccountId);
      } else {
        // 給初始值
        if (this.roleType === '7' && this.doctor_list?.length > 0) {
          if (!this.Form.controls['switchdoctor'].value) {
            this.Form.get('switchdoctor')?.setValue(this.doctor_list[0].docAccountId);
            this.accountService.setBdDoctor(this.doctor_list[0]);
          }
        }
      }

      this.form_item_init();
      this.form_change()

      // 讀取查詢條件
      const queryStr: any = sessionStorage.getItem('ChildCaseQuery');
      if (queryStr) {
        // 自動查詢
        this.onSearchByQuery(queryStr);

        // 清掉 storage，避免重複查詢
        sessionStorage.removeItem('ChildCaseQuery')
      }

      // 獲取選項清單
      this.get_code_id('CONTACT_STATUS');
      this.get_code_id('CASE_ACCEPT_LIST_STATUS');

    });
  }

  onCacheAttach(): void {
    this.onSearch();
  }

  //#endregion

  //#region 欄位定義
  Form: any = this.formBuilder.group({
    city_area_a: [null],
    city_area_b: [null],
    match_hosp_city_area_a: [null],
    match_hosp_city_area_b: [null],
    match_hosp_code: [null],
    child_born_sdate: [''],
    child_born_edate: [''],
    application_sdate: [''],
    application_edate: [''],
    parents_idno: ['', [TaiwanIDValidators.validateTaiwanID()]],
    ccase_status: [[]],
    caseno: [''],
    reserve_status: [[]],
    parity: [null],
    parity_num: [''],
    useraccount: [''],
    switchdoctor: [{ value: '', disabled: false }], // 切換醫師
  });

  form_item_init() {
    const user = this.authService.get_usr_obj();

    this.Form.controls['match_hosp_city_area_a'].enable({ emitEvent: false });
    this.Form.controls['match_hosp_city_area_b'].enable({ emitEvent: false });
    this.Form.controls['match_hosp_code'].enable({ emitEvent: false });

    if (this.user_obj.role_type === '7') {
      this.Form.controls['match_hosp_city_area_a'].setValue(this.dbdoctor['docOrganCityCode']);
      this.Form.controls['match_hosp_city_area_b'].setValue(this.dbdoctor['docOrganAreaCode']);
      this.Form.controls['match_hosp_code'].setValue(this.dbdoctor['docOrganCode']);
    } else {
      this.Form.controls['match_hosp_city_area_a'].setValue(user['userCitycode']);
      this.Form.controls['match_hosp_city_area_b'].setValue(user['userAreacode']);
      this.Form.controls['match_hosp_code'].setValue(user['userHospcode']);
    }

    const match_hosp_city_area_a = this.Form.controls['match_hosp_city_area_a'].value;
    const match_hosp_city_area_b = this.Form.controls['match_hosp_city_area_b'].value;
    if (match_hosp_city_area_a && match_hosp_city_area_b) {
      this.search_match_hosp_code();
    }

    // 更新欄位資料
    this.Form.controls['match_hosp_city_area_a'].updateValueAndValidity({ emitEvent: false });
    this.Form.controls['match_hosp_city_area_b'].updateValueAndValidity({ emitEvent: false });
    this.Form.controls['match_hosp_code'].updateValueAndValidity({ emitEvent: false });

    // 若院所登入，則鎖定查詢條件
    this.Form.controls['match_hosp_city_area_a'].disable();
    this.Form.controls['match_hosp_city_area_b'].disable();
    this.Form.controls['match_hosp_code'].disable();
  }

  form_change() {
    this.Form.get('city_area_a').valueChanges.subscribe((option: any) => {
      this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.Form.controls['city_area_b'].setValue(null);
    });

    this.Form.get('match_hosp_city_area_a').valueChanges.subscribe((option: any) => {
      const match_hosp_city_area_a = this.Form.controls['match_hosp_city_area_a'].value;
      const match_hosp_city_area_b = this.Form.controls['match_hosp_city_area_b'].value;

      if (match_hosp_city_area_a && match_hosp_city_area_b) {
        this.search_match_hosp_code();
      }
    });

    this.Form.get('switchdoctor')?.valueChanges.subscribe((value: number) => {
      const targetDoctor = this.doctor_list.find(d => d.docAccountId === value);
      if (targetDoctor) {
        this.accountService.setBdDoctor(targetDoctor);
        this.dbdoctor = targetDoctor;
        this.form_item_init()
        this.onSearch()
      }
    });
  }

  FromClear() {
    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      city_area_a: null,
      city_area_b: null,
      child_born_sdate: '',
      child_born_edate: '',
      application_sdate: '',
      application_edate: '',
      parents_idno: '',
      caseno: '',
      parity: null,
      parity_num: '',
      ccase_status: [],
      reserve_status: [],
    });

    // 清空搜尋結果
    this.data = [];
  }

  formatToTWDate(dateStr: string): string {
    const date = new Date(dateStr);
    const year = date.getFullYear() - 1911; // 轉換成民國年
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // 月份補0
    const day = date.getDate().toString().padStart(2, '0'); // 日期補0

    return `${year}/${month}/${day}`;
  }
  //#endregion

  //#region 獲取資料功能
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

  async getBindingDoctor() {
    let response: any;
    const user = this.user_obj;
    try {
      if (user) {
        const data_import = {
          status: ['1'],
          username: user.useraccount
        }

        // 個管員
        if (user.role_type === '7') {
          response = await firstValueFrom(this.commonApiService.get_binding_mgmt_Search_Doctor(data_import));
        }
      }

      this.doctor_list = response || [];

      // this.getBindingStatusName();
      // this.getRoleTypeName();
    } catch (error) {
      await this.commonService.handleError(error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  search_match_hosp_code() {
    const data_import = {
      cityCode: this.Form.controls['match_hosp_city_area_a'].value,
      areaCode: this.Form.controls['match_hosp_city_area_b'].value,
      roleCode: this.Form.controls['match_hosp_role_code']?.value ?? '2'
    };

    if (this.user_obj.role_type === '7') {
      this.match_hosp_code_list = [{
        OrganCode: this.dbdoctor['docOrganCode'],
        OrganName: this.dbdoctor['docOrganName'],
      }]
    } else {
      this.match_hosp_code_list = [{
        OrganCode: this.user_obj['userHospcode'],
        OrganName: this.user_obj['userHospsName'],
      }]
    }

    this.commonApiService.get_hosp_list(data_import).subscribe(
      (response: any) => {
        this.match_hosp_code_list = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  get_city() {
    this.commonApiService.getCityArea().subscribe(
      (data) => {
        this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
        this.cityAreaB = data.filter((options: any) => options.areaType === 'B');
        this.match_hosp_city_area_b_list = this.cityAreaB;
      },
      (error) => {
        console.error('Error fetching cityarea:', error);
      }
    );
  }
  //#endregion

  //#region 按鈕相關功能
  onSearch(): void {
    const form_values = this.Form.getRawValue();
    if (this.user_obj.role_type === '7') {
      form_values['role_type'] = this.dbdoctor['docROLE_TYPE'];
      form_values['useraccount'] = this.dbdoctor['doctoraccount'];
    } else {
      form_values['role_type'] = this.user_obj['role_type'];
      form_values['useraccount'] = this.user_obj['useraccount'];
    }

    form_values['ProcessUnit'] = this.user_obj['ProcessUnit'];
    form_values['IsActive'] = ['1'];

    // 呼叫 API 進行查詢
    this.parentApplyService.search(form_values).subscribe(
      (response: any) => {
        this.data = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  onSearchByQuery(queryStr: string): void {
    const form_values = this.Form.getRawValue();
    const queryObj = JSON.parse(queryStr);

    // 家長申請媒合待收案
    if (queryObj.ccase_status) {
      // 若不是陣列，需強制轉成陣列
      const ccaseStatusArr = Array.isArray(queryObj.ccase_status)
        ? queryObj.ccase_status
        : [queryObj.ccase_status];

      form_values.ccase_status = ccaseStatusArr;
      form_values.SEQ = queryObj.SEQ;
      this.Form.patchValue({ ccase_status: ccaseStatusArr }, { emitEvent: false });
    }

    form_values['ProcessUnit'] = this.user_obj['ProcessUnit'];
    form_values['useraccount'] = this.user_obj['useraccount'];
    form_values['role_type'] = this.user_obj['role_type'];
    form_values['IsActive'] = ['1'];

    // 呼叫 API 進行查詢
    this.parentApplyService.search(form_values).subscribe(
      (response: any) => {
        this.data = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  onAccept(item: any) {
    let isMDataSource = false;
    let isFDataSource = false;

    if (item.Relation === '1') {
      isMDataSource = true;
    } else if (item.Relation === '2') {
      isFDataSource = true;
    }

    const data_import = {
      //幼兒基本資料
      KidsName: item.ChildName,
      ChildIdno: item.ChildIdno,
      noChildIdno: !item.ChildIdno,
      ChildSex: item.ChildSex,
      parity: item.Parity,
      parity_num: item.Parity_num,
      BirthDay: item.KidsBD,
      ContactName: item.ContactName,
      ContactIdno: item.ContactIdno,
      Relation: item.Relation,
      RelationOther: item.RelationOther,
      ContactTel: item.ContactTel,
      LivingCityCode: item.LivingCityCode,
      LivingAreaCode: item.LivingAreaCode,
      LivingAdressZip: item.LivingAdressZip,
      LivingAdress: item.LivingAdress,
      MotherIdno: item.MomIdno,
      isMDataSource: isMDataSource,
      isFDataSource: isFDataSource,
      CaseType: '1',
      //媒合資料
      Sno: item.Sno,
      CaseAcceptListId: item.CaseAcceptListId,
    }

    // 資料存入Storgae
    this.childCaseService.setChildCaseInfo(
      data_import,
    );


    //直接導航，不傳 `state`
    this.router.navigate(['/childCaseContent/childCaseModify'], { queryParams: { mode: 'accept' } });
  }

  // 匯出excel表
  exportData() {
    this.loadingService.OpenLoading();

    // 定義前三列固定值
    const fixedRows = [
      {
        '欄位名稱': '填寫注意事項\n(不可刪除)',
        '幼兒姓名': '必填',
        '幼兒暫無身分證字號': '選填；如果無身分證字號填1；如有身分證字號則空白',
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

  nav(item: any) {
    const ContacCaseNO = item.ContacCaseNO;
    const CaseVerifyCode = item.CaseVerifyCode;
    const caseAcceptListId = item.CaseAcceptListId;
    const obj = {
      ContacCaseNO: ContacCaseNO,
      CaseVerifyCode: CaseVerifyCode,
      caseAcceptListId: caseAcceptListId
    }
    this.router.navigate(['/parentsapplycontent/' + ContacCaseNO], { state: obj });
  }

  toggleSelectAll(event: any) {
    const checked = event.target.checked;

    this.data.forEach((item: any) => {
      if (checked) {
        // 只有 CaseAcceptStatus 為 '2' 或 '3' 的項目才可以被選取
        if (item.STATUS_DESC === '待簽署通知函' || item.STATUS_DESC === '同意收案') {
          item.selected = checked;
        }
      } else {
        item.selected = checked;
      }
    });
  }
  //#endregion

  //#region 其他功能
  // 測試功能(測試帳號)
  isRoleAllow(): boolean {
    const useraccount = this.user_obj?.useraccount;
    const allowAccounts = this.commonService.isRoleAllow();
    return allowAccounts.includes(useraccount);
  }
  //#endregion

  //#region 頁數切換功能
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

  goToLastPage() {
    this.currentPage = this.totalPages;
  }

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }
  //#endregion
}
