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
import { AssignPageComponent } from '../../components/assignPage/assignPage.component'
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

interface OrganDtl {
  name: string;
  value: string;
  role: string;
  code: number;
}

interface CodeDtl {
  name: string;
  value: string;
}

@Component({
  selector: 'app-LDesignatedMgmt',
  templateUrl: './LDesignatedMgmt.component.html',
  styleUrls: ['./LDesignatedMgmt.component.scss'],

})

export class LDesignatedMgmtComponent implements OnInit, CacheAware {
  searchMode: string = 'A'; // 預設完整查詢
  roleType: string = '';
  isADSearch: string = '0'; // 0.轄區查詢 1.跨縣市查詢

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  data: any = [];

  match_hosp_code_list = [];
  city_area_b_list: any = [];
  match_hosp_city_area_b_list: any = [];

  user_obj: any = {};

  newDay = new Date(); // 取得今天日期
  lastYear = this.newDay.getFullYear(); // 民國今年 - 1 = 去年

  ConnieStatusList: CodeDtl[] = [];
  AssignStatusList: CodeDtl[] = [];
  ContactStatusList: CodeDtl[] = [];

  organ_list: OrganDtl[] = [];
  doctor_list: OrganDtl[] = [];

  PlanStatusList = [
    {
      name: '收案中',
      value: '1'
    },
    {
      name: '已結案',
      value: '2'
    },
    {
      name: '失聯',
      value: '3'
    },
    {
      name: '轉介',
      value: '4'
    }
  ];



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

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();
      this.roleType = this.user_obj.role_type;

      // 根據角色決定查詢模式
      this.tabSwitch();

      this.form_change();

      // 查詢下拉清單
      this.get_city();
      this.get_code_id('ConnieStatus');
      this.get_code_id('AssignStatus');
      this.get_code_id('ContactStatus');

      // 預設查詢
      this.onSearch()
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

  form_item_init() {
    const user = this.authService.get_usr_obj();
    this.Form.controls['city_area_a'].setValue(user.userCitycode);
    this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === user.userCitycode);
  }

  form_change() {
    // 低體重計畫基本資料
    this.Form.get('ConnieStatus')?.valueChanges.subscribe((value: string) => {
      const PlanStatusControl = this.Form.get('PlanStatus');
      if (value === '2') {
        PlanStatusControl?.enable();   // 啟用多選
      } else {
        PlanStatusControl?.disable();  // 關閉並清空
        PlanStatusControl?.setValue([]);
      }
    });
  }
  //#endregion

  //#region 欄位功能
  Form: any = this.formBuilder.group({
    ChildIdno: '',
    ContactStatus: '',
    AssignStatus: '',
    ConnieStatus: '',
    PlanStatus: { value: [], disabled: true },
    Doctor: '',
    Organ: '',
    BirthDay: '',
  });

  FromClear() {
    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      ChildIdno: '',
      ContactStatus: '',
      AssignStatus: '',
      ConnieStatus: '',
      PlanStatus: { value: [], disabled: true },
      Doctor: '',
      Organ: '',
      BirthDay: '',
    });

    // 清空搜尋結果
    this.data = [];
  }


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

  //#region 取得資料
  async get_organ(ID: number): Promise<OrganDtl[]> { // 明確指定回傳 Promise<CodeDtl[]>

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_mgmt_Organ_list({ OrganSno: ID }).subscribe(
        (response: any[]) => {
          if (Array.isArray(response) && response.length > 0) {
            const codeDtlArray: OrganDtl[] = response.map(item => ({
              name: item.OrganName,
              value: item.OrganSno,
              role: item.OrganRole,
              code: item.OrganCode
            }));
            resolve(codeDtlArray);
          } else {
            resolve([]);
          }
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  async get_doctor(ID: number): Promise<OrganDtl[]> { // 明確指定回傳 Promise<CodeDtl[]>

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_mgmt_Doctor_list({ ACCOUNT_ID: ID }).subscribe(
        (response: any[]) => {
          if (Array.isArray(response) && response.length > 0) {
            const codeDtlArray: OrganDtl[] = response.map(item => ({
              name: item.C_NAME,
              value: item.ACCOUNT_ID,
              role: item.ROLE_TYPE,
              code: item.USERNAME
            }));
            resolve(codeDtlArray);
          } else {
            resolve([]);
          }
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  get_city() {
    this.commonApiService.getCityArea().subscribe(
      (data) => {
        this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
        this.cityAreaB = data.filter((options: any) => options.areaType === 'B');
      },
      (error) => {
        console.error('Error fetching cityarea:', error);
      }
    );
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
            'sub': option.codeValue
          }
        });
        if (code_id === 'ConnieStatus') {
          this.ConnieStatusList = list;
        } else if (code_id === 'AssignStatus') {
          this.AssignStatusList = list;
        } else if (code_id === 'ContactStatus') {
          this.ContactStatusList = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  refresh_data() {
    this.onSearch()
  }
  //#endregion

  //#region 資料整理
  getAssignStatus(item: any) {
    if (item.fh_IsTemp) {
      return '衛生局未派案'
    } else {
      if (item.fh_IsAssign && item.fh_GetCaseDate) {
        return '已完成收案'
      } else if (item.fh_IsAssign && !item.fh_GetCaseDate) {
        return '已派案醫師未收案'
      } else {
        return '衛生局未派案'
      }
    }
  }

  getContactStatus(value: any) {
    if (value) {
      return '已聯繫'
    } else {
      return '未聯繫'
    }
  }

  getCityName(code: string) {
    // 取前兩碼
    const cityCode = code.substring(0, 2);
    // 在 this.cityAreaA 找對應的縣市
    const city = this.cityAreaA.find(item => item.areaCode === cityCode);
    // 回傳縣市名稱，找不到就回傳空字串或自訂提示
    return city ? city.areaName : '';
  }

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
  async onSearch(): Promise<void> {
    //清除舊資料
    this.data = [];
    this.goToFirstPage();

    const data_import = this.Form.getRawValue();

    // 衛生局限制查詢縣市
    if (this.user_obj.role_type === '3' || this.user_obj.role_type === '4') {
      data_import.city = this.user_obj.userCitycode
    }

    this.loadingService.OpenLoading();
    try {


      // const response = await firstValueFrom(this.commonApiService.get_BirthNotification_Assign(data_import));
      // this.data = response || [];
      this.data = [];

    } catch (error) {
      console.error('查詢失敗:', error);
    } finally {
      this.loadingService.CloseLoading();
    }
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

  openAssignPage(item: any) {
    this.dialog.open(AssignPageComponent, {
      panelClass: 'assign_form_dialog',
      data: {
        list: item
      }
    }).afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.refresh_data();
      }
    });
  }

  openCaseModify(item: any) {

    if (item.fh_ID) {
      this.childCaseService.setChildCaseInfo({
        CaseID: item.fh_ID,
        httpPath: '/LBWInfantMgmt'
      });

      this.router.navigate(['/childCaseContent/childCaseModify'], { queryParams: { mode: 'edit' } });
    } else {
      const zipCode = this.cityAreaB.find(b => b.areaCode === item.lbw_County_1)?.zipCode || '';
      const value = Number(item.bn_NBTI_SU);

      const data_import = {
        MotherName: item.bn_NBMOTHERNAME,
        MotherIdno: item.bn_NBMID, //母親身分證
        BirthDay: item.bn_NBBIRTHDAY, //幼兒生日
        parity: item.bn_NBTI === "單胎" ? '1' : '2',
        parity_num: isNaN(value) ? null : (value - 1).toString(),
        IsTemp: true,
        ChildSex: item.bn_NBSEX === "男生" ? '1' : '2',
        LivingCityCode: item.lbw_County_1.substring(0, 2),
        LivingAreaCode: item.lbw_County_1,
        LivingAdressZip: zipCode,
        LivingAdress: item.lbw_Address_1,
        KidsName: item.lbw_CaseName,
        ContactTel: item.bn_NBMOLITEL,
        ContactName: item.bn_NBMOTHERNAME,
        Relation: '1',
        CaseType: '2',
        CaseTypeRadio: '5',
        httpPath: '/LBWInfantMgmt'
      }

      // 資料存入Storgae
      this.childCaseService.setChildCaseInfo(data_import);


      //直接導航，不傳 `state`
      this.router.navigate(['/childCaseContent/childCaseModify'], { queryParams: { mode: 'accept' } });
    }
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
