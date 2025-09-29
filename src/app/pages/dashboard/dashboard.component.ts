import { Role } from './../role/role.component';
import { Component, ElementRef, OnInit, ViewChild, Injector } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
import { LoadingService } from '../../providers/services/loading.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../auth/auth.service';
import { OrganService } from '../../providers/services/organ.service';
import { AccountService } from '../../providers/services/account.service';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { finalize, firstValueFrom, lastValueFrom } from 'rxjs';
import { BindingModifyComponent } from '../../components/binding_modify/binding_modify.component';
import { MatDialog } from '@angular/material/dialog';
import { ChildCaseService } from './../../providers/services/child-case.service';
import { IdNumberValidator } from '../../providers/services/verification.service';
import dayjs from 'dayjs';
import { RouteReuseStrategy } from '@angular/router';
import { RouterStrategy } from '../../routecache';
import { AlarmCaseComponent } from '../../components/alarmCase/alarmCase.component'

interface CodeDtl {
  name: string;
  value: string;
}

interface OrganDtl {
  name: string;
  value: string;
  role: string;
}

interface Alarm {
  label: string;
  value: number;
  list: any[];
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],

})
export class DashboardComponent implements OnInit {
  searchMode: string = 'A'; // 預設完整查詢
  roleType: string = '';

  data: any[] = [];
  user_obj: any = {};
  doctor_list: any[] = [];

  status_list: CodeDtl[] = [];
  roletype_list: CodeDtl[] = [];
  RoleType_list: CodeDtl[] = [];
  organ_list: OrganDtl[] = [];

  start = false;
  isDialogOpen = false; // 控制彈窗顯示
  // selectedorgantype = ''; // 存儲選擇的類別

  FirstTime: any[] = [];
  SecondTime: any[] = [];
  ThirdTime: any[] = [];
  FourthTime: any[] = [];
  FifthTime: any[] = [];
  SixthTime: any[] = [];

  dbdoctor: any = {};

  expiringCases: Alarm[] = [
    { label: '第一次', value: 0, list: [] },
    { label: '第二次', value: 0, list: [] },
    { label: '第三次', value: 0, list: [] },
    { label: '第四次', value: 0, list: [] },
    { label: '第五次', value: 0, list: [] },
    { label: '第六次', value: 0, list: [] },
  ];

  teethCases: Alarm[] = [
    { label: '年齡已滿6個月尚未轉介', value: 0, list: [] },
    { label: '距離上次轉介已滿6個月', value: 0, list: [] },
  ];

  casesMgmt: Alarm[] = [
    { label: '收案滿3個月尚未新增紀錄', value: 0, list: [] },
    { label: '距離上次紀錄已超過3個月', value: 0, list: [] },
  ];

  other: Alarm[] = [
    { label: '滿三歲未結案(請自行結案)', value: 0, list: [] },
  ];


  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private commonApiService: CommonApiService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private authService: AuthService,
    private organService: OrganService,
    private sweetAlertService: SweetAlertService,
    private accountService: AccountService,
    private commonService: CommonService,
    private matDialog: MatDialog,
    private childCaseService: ChildCaseService,
    private injector: Injector
  ) { }

  //#region 初始化
  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;
      this.loadingService.OpenLoading();

      // 初始化登入用戶資料
      this.user_obj = this.authService.get_usr_obj();
      this.roleType = this.user_obj.role_type;
      this.dbdoctor = this.accountService.getBdDoctor();

      // 取得資料
      await this.getBindingDoctor();

      // 初始化綁定醫師
      if (this.dbdoctor) {
        this.Form.get('switchdoctor')?.setValue(this.dbdoctor.docAccountId);
        this.getAllList(this.dbdoctor.docOrganSno, this.dbdoctor.docAccountId)
      } else {
        // 給初始值
        if (this.roleType === '7' && this.doctor_list?.length > 0) {
          if (!this.Form.controls['switchdoctor'].value) {
            this.Form.get('switchdoctor')?.setValue(this.doctor_list[0].docAccountId);
            this.accountService.setBdDoctor(this.doctor_list[0]);
            this.getAllList(this.doctor_list[0].docOrganSno, this.doctor_list[0].docAccountId)
          }
        } else if (this.roleType === '5') {
          this.getAllList(this.user_obj.unit_id, undefined)
        } else {
          this.getAllList(this.user_obj.unit_id, this.user_obj.account_id)
        }
      }

      // 取得資料
      await this.getBindingDoctor();



      // 選擇頁面
      this.tabSwitch()

      this.get_code_id('BINDING_STATUS');
      this.get_code_id('USER_ROLE_TYPE');

      // 訂閱
      this.form_change()

      this.loadingService.CloseLoading();
    });
  }

  form_change() {
    this.Form.get('switchdoctor')?.valueChanges.subscribe((ownerid: number) => {
      this.loadingService.OpenLoading();
      // const docAccountId = this.Form.get('switchdoctor')?.value
      const targetDoctor = this.doctor_list.find(d => d.docAccountId === ownerid);
      if (targetDoctor) {
        this.accountService.setBdDoctor(targetDoctor);
      }
      this.getAllList(targetDoctor.docOrganSno, ownerid)
        .then(() => {
          // 處理結果
        })
        .catch(() => {
          // 錯誤處理
          this.loadingService.CloseLoading();
        })
        .finally(() => {
          this.loadingService.CloseLoading();
        });
    });

    // this.Form.get('switchdoctor')?.valueChanges.subscribe((value: number) => {
    //   this.loadingService.OpenLoading();
    //   this.getAllList(value)
    //   this.loadingService.CloseLoading();
    // });
  }

  tabSwitch() {
    if (this.roleType === '5') {
      this.searchMode = 'A'; // 醫療院所
    } else if (this.roleType === '6') {
      this.searchMode = 'B'; // 醫師
    } else if (this.roleType === '7') {
      this.searchMode = 'C'; // 醫師個管
    }
  }
  //#endregion

  //#region 表單功能
  Form: any = this.fb.group({
    ChildIdno: [{ value: '', disabled: false }, [Validators.required, IdNumberValidator()]], // 幼兒身分證
    BirthDay: [{ value: '', disabled: false }, Validators.required], // 幼兒生日

    username: [{ value: '', disabled: false }], // 帳號
    c_name: [{ value: '', disabled: false }], // 姓名
    status: [{ value: [], disabled: false }], // 狀態
    switchdoctor: [{ value: '', disabled: false }], // 切換醫師
  });

  FromClear() {
    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      ChildIdno: '',
      BirthDay: '',
      username: '',
      c_name: '',
      status: ''
    });

    // 清空搜尋結果
    this.data = [];
  }
  //#endregion

  //#region 獲取資料功能
  get_code_id(code_id: string) {
    const user = this.user_obj;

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

        if (code_id === 'USER_ROLE_TYPE') {
          this.roletype_list = list;
        } else if (code_id === 'BINDING_STATUS') {
          this.status_list = list;
        }

        // 依據 Role_Type 給予適當的查詢權限
        // 衛生局
        if (user.role_type === '3') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '4' || item.value === '5' || item.value === '6';
          });
          // 醫療院所
        } else if (user.role_type === '4') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '5' || item.value === '6';
          });
          // 醫療院所醫師
        } else if (user.role_type === '5') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '6' || item.value === '7';
          });
          // 醫療院所個管員
        } else if (user.role_type === '6') {
          this.RoleType_list = this.roletype_list.filter(item => {
            return item.value === '7';
          });
        } else {
          this.RoleType_list = this.roletype_list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  async getAllList(mid: number, ownerid?: number) {

    // 滿三歲未結案(請自行結案)
    const otherdata = await this.getOtherlist(mid, ownerid);
    this.other[0].value = Array.isArray(otherdata) ? otherdata.length : 0;
    this.other[0].list = Array.isArray(otherdata) ? otherdata : [];

    // 收案滿3個月尚未新增紀錄
    const Mgmt1data = await this.getMgmt1List(mid, ownerid);
    this.casesMgmt[0].value = Array.isArray(Mgmt1data) ? Mgmt1data.length : 0;
    this.casesMgmt[0].list = Array.isArray(Mgmt1data) ? Mgmt1data : [];

    // 距離上次紀錄已超過3個月
    const Mgmt2data = await this.getMgmt2List(mid, ownerid);
    this.casesMgmt[1].value = Array.isArray(Mgmt2data) ? Mgmt2data.length : 0;
    this.casesMgmt[1].list = Array.isArray(Mgmt2data) ? Mgmt2data : [];

    // 年齡已滿6個月尚未轉介
    const Teeth1data = await this.getTeeth1List(mid, ownerid);
    this.teethCases[0].value = Array.isArray(Teeth1data) ? Teeth1data.length : 0;
    this.teethCases[0].list = Array.isArray(Teeth1data) ? Teeth1data : [];

    // 距離上次轉介已滿6個月
    const Teeth2data = await this.getTeeth2List(mid, ownerid);
    this.teethCases[1].value = Array.isArray(Teeth2data) ? Teeth2data.length : 0;
    this.teethCases[1].list = Array.isArray(Teeth2data) ? Teeth2data : [];

    // 第X次
    const Caredata = await this.getCareList(mid, ownerid);
    this.expiringCases[0].value = Caredata.FirstTime ? Caredata.FirstTime.length : 0;
    this.expiringCases[0].list = Array.isArray(Caredata.FirstTime) ? Caredata.FirstTime : [];

    this.expiringCases[1].value = Caredata.SecondTime ? Caredata.SecondTime.length : 0;
    this.expiringCases[1].list = Array.isArray(Caredata.SecondTime) ? Caredata.SecondTime : [];

    this.expiringCases[2].value = Caredata.ThirdTime ? Caredata.ThirdTime.length : 0;
    this.expiringCases[2].list = Array.isArray(Caredata.ThirdTime) ? Caredata.ThirdTime : [];

    this.expiringCases[3].value = Caredata.FourthTime ? Caredata.FourthTime.length : 0;
    this.expiringCases[3].list = Array.isArray(Caredata.FourthTime) ? Caredata.FourthTime : [];

    this.expiringCases[4].value = Caredata.FifthTime ? Caredata.FifthTime.length : 0;
    this.expiringCases[4].list = Array.isArray(Caredata.FifthTime) ? Caredata.FifthTime : [];

    this.expiringCases[5].value = Caredata.SixthTime ? Caredata.SixthTime.length : 0;
    this.expiringCases[5].list = Array.isArray(Caredata.SixthTime) ? Caredata.SixthTime : [];
  }

  async getOtherlist(mid: number, ownerid?: number): Promise<any> {

    const data = {
      OwnerID: ownerid,
      MID: mid,
      caseTracking: '1',
    };

    try {
      const res = await firstValueFrom(
        this.childCaseService.searchCaseData(data)
          .pipe(finalize(() => this.loadingService.CloseLoading()))
      );
      return res;
    } catch (err) {
      console.error('查詢失敗:', err);
      throw err;
    }
  }

  async getMgmt1List(mid: number, ownerid?: number): Promise<any> {
    const data = {
      OwnerID: ownerid,
      MID: mid,
      caseTracking: '3',
    };

    try {
      const res = await firstValueFrom(
        this.childCaseService.searchCaseData(data)
          .pipe(finalize(() => this.loadingService.CloseLoading()))
      );
      return res;
    } catch (err) {
      console.error('查詢失敗:', err);
      throw err;
    }
  }

  async getMgmt2List(mid: number, ownerid?: number): Promise<any> {
    const data = {
      OwnerID: ownerid,
      MID: mid,
      caseTracking: '4',
    };

    try {
      const res = await firstValueFrom(
        this.childCaseService.searchCaseData(data)
          .pipe(finalize(() => this.loadingService.CloseLoading()))
      );
      return res;
    } catch (err) {
      console.error('查詢失敗:', err);
      throw err;
    }
  }

  async getTeeth1List(mid: number, ownerid?: number): Promise<any> {
    const data = {
      OwnerID: ownerid,
      MID: mid,
      caseTracking: '5',
    };

    try {
      const res = await firstValueFrom(
        this.childCaseService.searchCaseData(data)
          .pipe(finalize(() => this.loadingService.CloseLoading()))
      );
      return res;
    } catch (err) {
      console.error('查詢失敗:', err);
      throw err;
    }
  }

  async getTeeth2List(mid: number, ownerid?: number): Promise<any> {
    const data = {
      OwnerID: ownerid,
      MID: mid,
      caseTracking: '6',
    };

    try {
      const res = await firstValueFrom(
        this.childCaseService.searchCaseData(data)
          .pipe(finalize(() => this.loadingService.CloseLoading()))
      );
      return res;
    } catch (err) {
      console.error('查詢失敗:', err);
      throw err;
    }
  }

  async getCareList(mid: number, ownerid?: number): Promise<any> {
    const data = {
      OwnerID: ownerid,
      MID: mid,
      caseTracking: '7',
    };

    try {
      const res = await firstValueFrom(
        this.childCaseService.searchCaseData(data)
          .pipe(finalize(() => this.loadingService.CloseLoading()))
      );
      const classified = this.classifyCareList(Array.isArray(res) ? res : []);

      return classified;
    } catch (err) {
      console.error('查詢失敗:', err);
      throw err;
    }
  }


  getBindingStatusName(): void {
    this.data = this.data.map((item) => {
      const status = this.status_list.find(status => status.value === item.status);
      const statusName = status ? status.name : '-';

      return {
        ...item,
        statusName
      }
    });
  }

  getRoleTypeName(): void {
    this.data = this.data.map((item) => {
      const type = this.roletype_list.find(type => type.value === item.role_type);
      const RoleTypeName = type ? type.name : '-';

      return {
        ...item,
        RoleTypeName
      }
    });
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

  //#region 預防保健年齡對應
  getMonthDiff(birthDay: string): number {
    const birth = new Date(birthDay);
    const now = new Date();
    return (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  }

  getDayDiff(target: Date): number {
    const now = new Date();
    // 只取日期部分
    const utc1 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const utc2 = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
    return Math.floor((utc2 - utc1) / (1000 * 60 * 60 * 24));
  }

  classifyCareList(res: any[]) {
    const FirstTime: any[] = [];
    const SecondTime: any[] = [];
    const ThirdTime: any[] = [];
    const FourthTime: any[] = [];
    const FifthTime: any[] = [];
    const SixthTime: any[] = [];

    res.forEach(item => {
      const birthDay = item.BirthDay;
      const monthAge = this.getMonthDiff(birthDay);

      // 各階段對應的目標日
      let targetMonth = 0;
      if (monthAge >= 0 && monthAge < 2) targetMonth = 2;
      else if (monthAge >= 2 && monthAge < 4) targetMonth = 4;
      else if (monthAge >= 4 && monthAge < 10) targetMonth = 10;
      else if (monthAge >= 10 && monthAge < 18) targetMonth = 18;
      else if (monthAge >= 18 && monthAge < 24) targetMonth = 24;
      else if (monthAge >= 24 && monthAge < 36) targetMonth = 36;

      if (targetMonth > 0) {
        const birth = new Date(birthDay);
        const targetDate = new Date(birth.getFullYear(), birth.getMonth() + targetMonth, birth.getDate());
        const dayDiff = this.getDayDiff(targetDate);
        // 只保留距離目標日 0~14 天內
        if (dayDiff > 0 && dayDiff <= 14) {
          if (targetMonth === 2) FirstTime.push(item);
          else if (targetMonth === 4) SecondTime.push(item);
          else if (targetMonth === 10) ThirdTime.push(item);
          else if (targetMonth === 18) FourthTime.push(item);
          else if (targetMonth === 24) FifthTime.push(item);
          else if (targetMonth === 36) SixthTime.push(item);
        }
      }
    });

    return { FirstTime, SecondTime, ThirdTime, FourthTime, FifthTime, SixthTime };
  }
  //#endregion

  //#region 按鈕相關功能
  async onSearch(): Promise<void> {
    this.Form.markAllAsTouched(); // 顯示所有欄位錯誤

    const childIdnoControl = this.Form.get('ChildIdno');
    const birthDay = this.Form.get('BirthDay')?.value;
    const childIdno = childIdnoControl?.value;

    // 空值檢查（只檢查生日）
    if (!birthDay) {
      await this.sweetAlertService.showWarning('請填寫幼兒的出生日期');
      return;
    }

    let noChildIdno = false;

    // 先檢查是否有填寫身分證
    if (!childIdno) {
      await this.sweetAlertService.showWarning('請填寫幼兒身分證字號');
      return;
    }

    if (!childIdno) {
      // 身分證為空 → 不檢查格式
      noChildIdno = true;
    } else {
      // 身分證有值 → 檢查格式
      noChildIdno = false;
      // if (childIdnoControl?.hasError('invalidIdNumber')) {
      //   await this.sweetAlertService.showWarning('身分證格式錯誤，請重新輸入');
      //   return;
      // }
    }

    const data_import = {
      noChildIdno: noChildIdno,
      childIdno: childIdno,
      birthDay: birthDay,
      doctorid: this.user_obj.account_id,
      unit_id: this.user_obj.unit_id
    };

    try {
      const result: any = await lastValueFrom(this.childCaseService.checkCaseReceived(data_import));

      if (result.received) {
        await this.sweetAlertService.showWarning(result.message); // 用物件裡的 message
      } else {
        this.childCaseService.clearChildCaseInfo();
        this.childCaseService.setChildCaseInfo({
          ChildIdno: childIdno,
          BirthDay: birthDay
          // BirthDay: birthDay ? dayjs(birthDay).format('YYYY/MM/DD') : ''
        });
        this.router.navigate(['/childCaseContent/childCaseModify'], { queryParams: { mode: 'add' } });
      }
    } catch (error) {
      await this.sweetAlertService.showError('查詢時發生錯誤，請稍後再試');
    }
  }


  onAdd() {
    this.router.navigate(['/childCaseContent/childCaseModify'], { queryParams: { mode: 'add' } });
  }

  isRoleAllowAdded(): boolean {
    const role = this.user_obj?.role_type;
    return role !== '5';
  }
  //#endregion

  //#region 彈跳表單
  otherList(item: any) {
    this.matDialog.open(AlarmCaseComponent, {
      panelClass: 'popup_form_dialog',
      data: {
        list: item.list
      }
    });
  }

  //#endregion

  //#region 頁面導向
  PageNavigation(Num: number) {
    // 清除 RouterStrategy 快取
    const reuseStrategy = this.injector.get(RouteReuseStrategy) as RouterStrategy;
    reuseStrategy.clearAllCache();

    if (Num === 1) {
      // 家長申請媒合待收案
      sessionStorage.setItem('ChildCaseQuery', JSON.stringify({ ccase_status: '3' }));
      this.router.navigate(['/parentsapply']);
    } else if (Num === 2) {
      // 衛生局指定個案待收案
      sessionStorage.setItem('ChildCaseQuery', JSON.stringify({ CaseType: '2', ContactStatus: '1' }));
      this.router.navigate(['/childCaseManagement']);
    } else if (Num === 3) {
      // 滿三歲未結案(請自行結案)
      sessionStorage.setItem('ChildCaseQuery', JSON.stringify({ caseTracking: '1' }));
      this.router.navigate(['/childCaseManagement']);
    } else if (Num === 4) {
      // 父母資料待後補
      sessionStorage.setItem('ChildCaseQuery', JSON.stringify({ caseTracking: '9' }));
      this.router.navigate(['/childCaseManagement']);
    }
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

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }
  //#endregion
}
