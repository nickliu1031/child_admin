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

  goToLastPage() {
    this.currentPage = this.totalPages;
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

  onSearch(): void {
    const form_values = this.Form.getRawValue();

    this.loadingService.OpenLoading();
    this.parentApplyService.findOldCaseAdmin(form_values).pipe(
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

  toggleSelectAll(event: any) {
    const checked = event.target.checked;

    this.data.forEach((item: any) => {
      item.selected = checked;
    });
  }

  exportData() {
    this.loadingService.OpenLoading();

    const selectedData = this.data
      .filter((item: any) => item.selected)
      .map((item: any) => ({
        Sno: '',
        ContacCaseNO: item.ContacCaseNO,
        Contactrelation: item.Contactrelation,
        ContactName: item.ContactName,
        MomNationality: item.MomNationality,
        Kidmontherid: item.Kidmontherid,
        ContactTel: item.ContactTel,
        ContactTelVerify: null,
        ContacteMail: item.ContacteMail,
        CaseVerifyCode: null,
        IsBorn: item.IsBorn,
        KidName: item.KidName,
        KidId: item.KidId,
        KidNoCensus: item.KidNoCensus,
        kidbirthdate: item.kidbirthdate,
        Parity: item.Parity,
        ParityNum: item.ParityNum,
        LivingCityCode: item.LivingCityCode,
        LivingAreaCode: item.LivingAreaCode,
        LivingAdress: item.LivingAdress,
        RegCityCode: '',
        RegAreaCode: '',
        RegAddress: '',
        CreateDT: item.CreateDT,
        ContactStatus: '2',
        CloseReason: null,
        TransferHospsCode: item.TransferHospsCode,
        TransferHospsName: null,
        TransferHospsDT: null,
        ProcessUnit: null,
        ModifyDT: item.ModifyDT,
        EndDT: item.EndDT,
        ModifyUser: item.ModifyUser,
        ChildSex: item.ChildSex,
        OldCaseId: item.OldCaseId,
        ContactIdno: item.ContactIdno,
        ChildBrDt: '',
        caseType: '0',
        ContactStatusDesc: '2',
        PriorityListId: '',
        Seq: 1,
        KidsHopsCode: item.KidsHopsCode,
        KidsHopsName: item.KidsHopsName,
        KidsDoctorCode: item.KidsDoctorCode,
        KidsDoctorName: item.KidsDoctorName,
        CaseAcceptStatus: '2',
        StatusOther: null,
        CreatedByHealth: '0',
        CaseAcceptStatusDesc: '2',
        ChildName: item.ChildName,
        hosp_city_area_a: item.hosp_city_area_a,
        hosp_city_area_b: item.hosp_city_area_b
      }));

    if (selectedData.length <= 0) {
      this.loadingService.CloseLoading();
      return;
    }

    this.esxportToExcelService.exportToExcel(selectedData, this.commonService.getTodayDate('yyyy/mm/dd'));
    this.loadingService.CloseLoading();
  }

  FromClear() {
    this.Form.reset();
    this.data = [];
  }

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
