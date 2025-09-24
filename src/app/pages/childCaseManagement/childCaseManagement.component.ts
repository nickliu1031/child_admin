import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
import { CityArea } from '../../../models/city-area.model';
import { LoadingService } from '../../providers/services/loading.service';
import { filter, finalize } from 'rxjs/operators';
import { NavigationEnd, Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';
import { ExportToExcelService } from '../../providers/services/json-to-excel.service';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { ChildCaseService } from '../../providers/services/child-case.service';
import { AccountService } from '../../providers/services/account.service'
import { DoctorJobsComponent } from '../../components/doctorjobs/doctorjobs.component';
import { CaseCloseedComponent } from '../../components/case-closeed/case-closeed.component'
import { MatDialog } from '@angular/material/dialog';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import dayjs from 'dayjs';
import { ActivatedRoute } from '@angular/router';
import { CacheAware } from '../../cache-aware'
import { firstValueFrom } from 'rxjs';

interface CaseItem {
  ReviewStatus: string;
  KidsName: string;
  ChildIdno: string;
  BirthDay: string;
  CaseType: string;
  KidsHopsName: string;
  KidsDoctorName: string;
  CaseEndDate: string;
}

interface CodeDtl {
  name: string;
  value: string;
}

@Component({
  selector: 'app-childCaseManagement',
  templateUrl: './childCaseManagement.component.html',
  styleUrls: ['./childCaseManagement.component.scss'],

})

export class ChildCaseManagementComponent implements OnInit, CacheAware {
  searchMode: string = 'B'; // 預設完整查詢
  roleType: string = '';
  isADSearch: string = '0'; // 0.轄區查詢 1.跨縣市查詢

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  data: any = [];

  match_hosp_code_list = [];
  city_area_b_list: any = [];
  match_hosp_city_area_b_list: any = [];

  CASE_SOURCE_Specify: CodeDtl[] = [];
  CASE_SOURCE_All: CodeDtl[] = [];
  CASE_SOURCE_list: CodeDtl[] = [];
  REVIEW_STATUS_list: CodeDtl[] = [];
  TRACKING_LIST_list: CodeDtl[] = [];
  CLOSED_STATUS_list: CodeDtl[] = [];
  CHILD_AGE_list: CodeDtl[] = [];
  TRACKING_LIST_BUREAU_list: CodeDtl[] = [];
  CONTACT_STATUS_list: CodeDtl[] = [];

  user_obj: any = {};
  dbdoctor: any = {};
  doctor_list: any[] = [];

  newDay = new Date(); // 取得今天日期
  lastYear = this.newDay.getFullYear(); // 民國今年 - 1 = 去年

  constructor(
    private router: Router,
    private commonApiService: CommonApiService,
    private commonService: CommonService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private esxportToExcelService: ExportToExcelService,
    private sweetAlertService: SweetAlertService,
    private childCaseService: ChildCaseService,
    private accountService: AccountService,
    private dialog: MatDialog,
    private breakpointObserver: BreakpointObserver,
    private route: ActivatedRoute,
  ) { }

  start = false;


  //#region 初始化
  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 根據角色決定查詢模式
      this.tabSwitch();

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();
      this.roleType = this.user_obj.role_type;
      this.dbdoctor = this.accountService.getBdDoctor();

      // 取得資料
      await this.getBindingDoctor();

      // 初始化綁定醫師
      if (this.dbdoctor) {
        this.Form.get('switchdoctor')?.setValue(this.dbdoctor.docAccountId);
      }

      this.form_change();

      // 讀取查詢條件
      const queryStr: any = sessionStorage.getItem('ChildCaseQuery');
      if (queryStr) {
        // 自動查詢
        this.onSearchByQuery(queryStr);

        // 清掉 storage，避免重複查詢
        sessionStorage.removeItem('ChildCaseQuery')
      }

      // 查詢下拉清單
      this.get_code_id('CASE_SOURCE');
      this.get_code_id('REVIEW_STATUS');
      this.get_code_id('TRACKING_LIST');
      this.get_code_id('CLOSED_STATUS');
      this.get_code_id('CHILD_AGE');
      this.get_code_id('TRACKING_LIST_BUREAU');
      this.get_code_id('CONTACT_STATUS');
    });
  }

  onCacheAttach(): void {
    this.onSearch();
  }

  tabSwitch() {
    if (this.roleType === '1' || this.roleType === '2') {
      this.searchMode = 'A'; // 管理中心(醫事司、管理中心)
    } else if (this.roleType === '3' || this.roleType === '4') {
      this.searchMode = 'A'; // 衛生局(衛生局主管、衛生局個管)
    } else if (this.roleType === '5' || this.roleType === '6' || this.roleType === '7') {
      this.searchMode = 'B'; // 醫療院所(醫師、醫師個管)
    }
  }

  form_change() {
    this.Form.get('switchdoctor')?.valueChanges.subscribe((value: number) => {
      const targetDoctor = this.doctor_list.find(d => d.docAccountId === value);
      if (targetDoctor) {
        this.accountService.setBdDoctor(targetDoctor);
        this.dbdoctor = targetDoctor;
        this.onSearch()
      }
    });

    // 個案身分別
    this.Form.get('CaseType')?.valueChanges.subscribe((value: string) => {
      const CaseTypeRadioControl = this.Form.get('CaseTypeRadio');
      if (value === '2') {
        CaseTypeRadioControl?.enable();   // 啟用多選
      } else {
        CaseTypeRadioControl?.disable();  // 關閉並清空
        CaseTypeRadioControl?.setValue([]);
      }
    });

    // 計畫期程區間
    this.Form.get('schedule')?.valueChanges.subscribe((value: string) => {
      const GetCaseStartControl = this.Form.get('GetCaseStart');
      const GetCaseEndControl = this.Form.get('GetCaseEnd');

      if (value === '2') {
        this.disableSearchFields();
      } else {
        this.enableSearchFields();
      }

      if (value !== '3') {
        GetCaseStartControl?.setValue('');
        GetCaseEndControl?.setValue('');
      }
    });
  }
  //#endregion

  //#region 欄位功能
  Form: any = this.formBuilder.group({
    schedule: '1',
    careEnd: this.newDay,
    other_sdate: '',
    other_edate: '',
    ChildIdno: '',
    BirthDay: '',
    doctorname: '',
    hospname: '',
    age: '',
    caseEndStatus: '',
    CaseType: '',
    closedStatus: '',
    reviewStatus: '',
    caseTracking: '',
    caseTracking_b: '',
    CaseTypeRadio: { value: [], disabled: true },
    // CaseTypeRadio: new FormControl({ value: [], disabled: true }), // 初始為 disabled
    GetCaseStart: '',
    GetCaseEnd: '',
    NoId: '',
    ContactStatus: '',
    switchdoctor: [{ value: '', disabled: false }], // 切換醫師
  });

  FromClear() {
    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      schedule: '1',
      careEnd: this.newDay,
      other_sdate: '',
      other_edate: '',
      ChildIdno: '',
      BirthDay: '',
      doctorname: '',
      hospname: '',
      age: '',
      caseEndStatus: '',
      reviewStatus: '',
      caseTracking: '',
      caseTracking_b: '',
      CaseType: '',
      closedStatus: '',
      CaseTypeRadio: [],
      // CaseTypeRadio: new FormControl({ value: [], disabled: true }), // 初始為 disabled
      GetCaseStart: '',
      GetCaseEnd: '',
      NoId: '',
      ContactStatus: '',
    });

    // 清空搜尋結果
    this.data = [];
  }

  disableSearchFields() {
    const fields = [
      'ChildIdno',
      'BirthDay',
      'doctorname',
      'hospname',
      'age',
      'caseEndStatus',
      'CaseType',
      'reviewStatus',
      'caseTracking',
      'caseTracking_b',
      'closedStatus',
    ];

    fields.forEach(field => this.Form.get(field)?.disable());
  }

  enableSearchFields() {
    const fields = [
      'ChildIdno',
      'BirthDay',
      'doctorname',
      'hospname',
      'age',
      'caseEndStatus',
      'CaseType',
      'reviewStatus',
      'caseTracking',
      'caseTracking_b',
      'closedStatus',
    ];

    fields.forEach(field => this.Form.get(field)?.enable());
  }

  toggleSelectAll(event: any) {
    const checked = event.target.checked;

    this.data.forEach((item: any) => {
      item.selected = checked;
    });
  }

  exportData() {
    return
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



  getReviewStatusTooltip(item: any): string {
    let message = '';
    if (item.Review === '3') {
      if (item.ReviewChk1) {
        message += '通知函(新生兒轉介卡)未上傳/上傳有誤';
      }
      if (item.ReviewChk2) {
        if (message !== '') {
          message += '、';
        }
        message += '基本資料誤植(身分證/生日/其他)';
      }
    }
    return message;
  }
  //#endregion

  //#region API取得資料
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
            'sub': option.codeValue
          }
        });
        if (code_id === 'CASE_SOURCE') {
          this.CASE_SOURCE_All = list;
          this.CASE_SOURCE_Specify = list.filter((item: any) => item.name === '指定收案');
          this.CASE_SOURCE_list = list.filter((item: any, index: any, self: any) =>
            index === self.findIndex((t: { name: any; }) => t.name === item.name)
          );
        } else if (code_id === 'REVIEW_STATUS') {
          this.REVIEW_STATUS_list = list;
        } else if (code_id === 'TRACKING_LIST') {
          this.TRACKING_LIST_list = list;
        } else if (code_id === 'CLOSED_STATUS') {
          this.CLOSED_STATUS_list = list;
        } else if (code_id === 'CHILD_AGE') {
          this.CHILD_AGE_list = list;
        } else if (code_id === 'TRACKING_LIST_BUREAU') {
          this.TRACKING_LIST_BUREAU_list = list;
        } else if (code_id === 'CONTACT_STATUS') {
          this.CONTACT_STATUS_list = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  search_match_hosp_code() {
    const data_import = {
      cityCode: this.Form.controls['match_hosp_city_area_a'].value,
      areaCode: this.Form.controls['match_hosp_city_area_b'].value,
      roleCode: this.Form.controls['match_hosp_role_code']?.value ?? '2'
    };

    this.commonApiService.get_hosp_list(data_import).subscribe(
      (response: any) => {
        this.match_hosp_code_list = response; // 將查詢結果賦值到 data 中，顯示在表格內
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
  //#endregion

  //#region 資料整理
  get custom(): string {
    const lastYear = this.newDay.getFullYear();
    const month = '09';
    const day = '30';
    return `${lastYear}/${month}/${day}`;
  }

  get today(): Date {
    return this.newDay;
  }

  get careStart(): string {
    const lastYear = this.newDay.getFullYear() - 1;
    const month = '10';
    const day = '01';
    return `${lastYear}/${month}/${day}`; // 例如：2024-10-01
  }

  formatToTWDate(dateStr: string): string {
    const date = new Date(dateStr);
    const year = date.getFullYear() - 1911; // 轉換成民國年
    const month = (date.getMonth() + 1).toString().padStart(2, '0'); // 月份補0
    const day = date.getDate().toString().padStart(2, '0'); // 日期補0

    return `${year}/${month}/${day}`;
  }

  getCaseTypeName(value: string): string {
    let match = this.CASE_SOURCE_All.find(opt => opt.value === value);
    return match ? match.name : '指定收案';
  }

  getAgeString(value: string) {
    const age = this.commonService.getAgeString(value)
    return age;
  }

  maskIdNumber(id: string): string {
    if (!id || id.length < 10) return id; // 若長度不足不處理
    return id.substring(0, 3) + '***' + id.substring(6);
  }
  //#endregion

  //#region 按鈕功能
  onSearch(): void {
    const form_values = this.Form.getRawValue();
    const user = this.user_obj;

    // 檢查日期區間
    if (form_values.GetCaseStart && form_values.GetCaseEnd) {
      if (new Date(form_values.GetCaseStart) > new Date(form_values.GetCaseEnd)) {
        this.sweetAlertService.showError('起始日期不能大於結束日期');
        return;
      }
    }

    // 給予GetCaseDate的查詢區間(衛生局)
    if (this.searchMode === 'A') {
      if (form_values.schedule === '1') {
        const careend = this.Form.get('careEnd').value;
        const todayTWFormat = this.formatToTWDate(this.today.toISOString().split('T')[0]);
        const careendTWFormat = this.formatToTWDate(careend);

        if (careendTWFormat === todayTWFormat) {
          form_values.GetCaseEnd = this.today;
        } else {
          form_values.GetCaseEnd = new Date(this.custom);
        }
        form_values.GetCaseStart = new Date(this.careStart);
      } else if (form_values.schedule === '2') {
        form_values.caseTracking_b = '1';
        delete form_values.GetCaseStart;
        delete form_values.GetCaseEnd;
      }
      delete form_values.careEnd;
    }

    // 根據角色設定查詢條件
    if (this.isADSearch === '0') {
      if (user.role_type === '4' || user.role_type === '3') {
        form_values.City = user.userCitycode;
      } else if (user.role_type === '5') {
        form_values.MID = user.unit_id;
      } else if (user.role_type === '6') {
        form_values.OwnerID = user.account_id;
      } else if (user.role_type === '7') {
        form_values.OwnerID = this.dbdoctor.docAccountId;
      }
    }

    this.loadingService.OpenLoading();

    this.childCaseService.searchCaseData(form_values)
      .pipe(finalize(() => {
        this.loadingService.CloseLoading();
      }))
      .subscribe({
        next: (response: any) => {
          this.data = response; // 將查詢結果賦值到 data 中，顯示在表格內
        },
        error: (error) => {
          console.error('查詢失敗:', error);
        }
      });
  }

  onSearchByQuery(queryStr: string): void {
    const form_values = this.Form.getRawValue();
    const user = this.user_obj;
    const queryObj = JSON.parse(queryStr);

    // 滿三歲未結案(提醒醫師要結案)
    if (queryObj.caseTracking) {
      form_values.caseTracking = queryObj.caseTracking
      this.Form.patchValue({ caseTracking: queryObj.caseTracking }, { emitEvent: false });
    }
    if (queryObj.caseTracking_b) {
      form_values.caseTracking_b = queryObj.caseTracking_b
      this.Form.patchValue({ caseTracking_b: queryObj.caseTracking_b }, { emitEvent: false });
    }

    if (queryObj.NoId) {
      form_values.NoId = queryObj.NoId
      this.Form.patchValue({ NoId: queryObj.NoId }, { emitEvent: false });
    }

    if (queryObj.reviewStatus) {
      form_values.reviewStatus = queryObj.reviewStatus
      this.Form.patchValue({ reviewStatus: queryObj.reviewStatus }, { emitEvent: false });
    }

    if (queryObj.CaseType) {
      form_values.CaseType = queryObj.CaseType
      this.Form.patchValue({ CaseType: queryObj.CaseType }, { emitEvent: false });
    }

    if (queryObj.ContactStatus) {
      form_values.ContactStatus = queryObj.ContactStatus
      this.Form.patchValue({ ContactStatus: queryObj.ContactStatus }, { emitEvent: false });
    }

    // 根據角色設定查詢條件
    if (this.isADSearch === '0') {
      if (user.role_type === '4' || user.role_type === '3') {
        form_values.City = user.userCitycode;
      } else if (user.role_type === '5') {
        form_values.MID = user.unit_id;
      } else if (user.role_type === '6') {
        form_values.OwnerID = user.account_id;
      } else if (user.role_type === '7') {
        form_values.OwnerID = this.dbdoctor.docAccountId;
      }
    }

    this.loadingService.OpenLoading();

    this.childCaseService.searchCaseData(form_values)
      .pipe(finalize(() => {
        this.loadingService.CloseLoading();
      }))
      .subscribe({
        next: (response: any) => {
          this.data = response; // 將查詢結果賦值到 data 中，顯示在表格內
        },
        error: (error) => {
          console.error('查詢失敗:', error);
        }
      });
  }

  onAdd() {
    // 清除 sessionStorage
    this.childCaseService.clearChildCaseInfo();

    this.router.navigate(['/childCaseContent/childCaseModify'], { queryParams: { mode: 'add' } });
  }

  onEdit(item: any) {
    const AccountID = item.OwnerID === null ? "" : item.OwnerID;

    // 保存Accoount資料
    this.accountService.setAccountInfo({
      AccountID: AccountID
    });

    //保存childCase資料
    this.childCaseService.setChildCaseInfo({
      CaseID: item.CaseID,
      MID: item.MID,
      OwnerID: item.OwnerID,
      ChildIdno: item.ChildIdno,
      KidsName: item.KidsName,
      BirthDay: item.BirthDay ? dayjs(item.BirthDay).format('YYYY/MM/DD') : '',
      GetCaseDate: item.GetCaseDate
    });

    // 直接導航，不傳 `state`
    this.router.navigate(['/childCaseContent/childCaseModify'], { queryParams: { mode: 'edit' } });
  }

  onClosed(item: any, mode: string) {
    if (item.Review === '3' || item.Review === '4') {
      this.sweetAlertService.showError('審查狀態「尚未通過 及 重新送審」者，不可結案');
      return
    }

    this.dialog.open(CaseCloseedComponent, {
      panelClass: 'closed_form_dialog',
      data: {
        item,
        mode
      }
    });
  }

  openDocJobs(item: any) {
    const birth = item.BirthDay;
    const age = this.getAgeString(birth); // 你已有這函式

    this.childCaseService.getDocjobList(birth).subscribe(jobs => {
      this.dialog.open(DoctorJobsComponent, {
        panelClass: 'popup_form_dialog',
        data: {
          name: item.KidsName,
          doctor: item.AcceptDocName || '未指定',
          birth: dayjs(birth).format('YYYY/MM/DD'), // 看你要哪種格式
          age,
          jobs
        }
      });
    });
  }

  isADSearchBtn() {
    this.isADSearch = this.isADSearch === '1' ? '0' : '1';
    this.router.navigateByUrl('/childCaseManagement');
    this.FromClear();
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
