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
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { BindingModifyComponent } from '../../components/binding_modify/binding_modify.component';
import { MatDialog } from '@angular/material/dialog';
import { ChildCaseService } from './../../providers/services/child-case.service';
import { IdNumberValidator } from '../../providers/services/verification.service';
import dayjs from 'dayjs';
import { RouteReuseStrategy } from '@angular/router';
import { RouterStrategy } from '../../routecache';

interface CodeDtl {
  name: string;
  value: string;
}

interface OrganDtl {
  name: string;
  value: string;
  role: string;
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

  // 測試資料
  expiringCases = [
    { label: '第一次', value: 0 },
    { label: '第二次', value: 0 },
    { label: '第三次', value: 0 },
    { label: '第四次', value: 0 },
    { label: '第五次', value: 0 },
    { label: '第六次', value: 0 },
  ];

  teethCases = [
    { label: '年齡已滿6個月尚未轉介', value: 0 },
    { label: '距離上次轉介已滿6個月', value: 0 },
  ];

  casesMgmt = [
    { label: '收案滿3個月尚未新增紀錄', value: 0 },
    { label: '距離上次紀錄已超過3個月', value: 0 },
  ];

  other = [
    { label: '滿三歲未結案(請自行結案)', value: 0 },
  ];

  doctorList = [
    { name: '胡國全', value: "M111" },
    { name: '張育希', value: "M222" },
    { name: '莊意秀', value: "M333" },
    { name: '林婉韻', value: "M444" },
    { name: '傅思瑋', value: "M555" }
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

      // 初始化登入用戶資料
      this.user_obj = this.authService.get_usr_obj();
      this.roleType = this.user_obj.role_type;

      // 取得資料
      await this.getBindingDoctor();


      // 選擇頁面
      this.tabSwitch()

      // 給初始值
      if (this.roleType === '7' && this.doctor_list?.length > 0) {
        this.Form.get('switchdoctor')?.setValue(this.doctor_list[0].doctoraccount);
      }

      this.get_code_id('BINDING_STATUS');
      this.get_code_id('USER_ROLE_TYPE');
    });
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
    const user = this.user_obj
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

    // try {
    //   const isReceived = await lastValueFrom(this.childCaseService.checkCaseReceived(data_import));

    //   if (isReceived) {
    //     await this.sweetAlertService.showWarning('此幼兒已有收案紀錄');
    //   } else {
    //     this.childCaseService.clearChildCaseInfo();
    //     this.router.navigate(['/childCaseContent/childCaseModify'], { queryParams: { mode: 'add' } });
    //   }
    // } catch (error) {
    //   await this.sweetAlertService.showError('查詢時發生錯誤，請稍後再試');
    // }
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
  async binding_Modify_dialog(item: any, mode: 'edit' | 'add' | 'view') {
    // 開啟輸入表單
    const dialogRef = this.matDialog.open(BindingModifyComponent, {
      hasBackdrop: true,
      backdropClass: 'popup_form_backdrop',
      panelClass: 'popup_form_dialog',
      data: {
        account_id: item ? item.account_id : '',
        mode: mode
      }
    });

    const dialogData: any = await lastValueFrom(dialogRef.afterClosed());
    const user = this.user_obj;
    const caseMagdata = this.data;

    if (!dialogData) {
      return false;
    }

    if (mode === 'add') {
      try {
        this.loadingService.OpenLoading();

        // 檢查個管員資料是否存在
        const CaseData: any = await firstValueFrom(this.commonApiService.getCaseManagerData(dialogData.username));
        if (CaseData) {
          const NameCheck = CaseData.Name !== dialogData.c_name;
          const OrganCodeCheck = CaseData.OrganCode !== dialogData.organcode;

          if (NameCheck) {
            await this.sweetAlertService.showError(`輸入的個管員姓名與帳號不符，請確認後重新輸入`);
            this.loadingService.CloseLoading();
            return
          }

          if (OrganCodeCheck) {
            await this.sweetAlertService.showError(`輸入的個管員單位與帳號不符，請確認後重新輸入`);
            this.loadingService.CloseLoading();
            return
          }

          // 檢查醫師資料是否存在，不存在則建立
          const doctorInfo = {
            USERNAME: user.useraccount,
            OrganCode: user.userHospcode,
            C_NAME: user.username
          };

          const DoctorData = await firstValueFrom(this.commonApiService.addDoctorData(doctorInfo));


          // 檢查是否已經有相同綁定資料
          const isExist = caseMagdata.some(item =>
            item.DoctorId === DoctorData.HospitalDoctorId &&
            item.CaseManagerId === CaseData.CaseManagerId
          );

          if (isExist) {
            await this.sweetAlertService.showError(`綁定資料已存在`);
            this.loadingService.CloseLoading();
            return;
          }

          const data_import = {
            HospitalDoctorId: DoctorData.HospitalDoctorId,
            CaseManagerId: CaseData.CaseManagerId
          };

          // 創建綁定資料
          const bindingData = await this.CreateBinding(data_import);

          if (!bindingData) {
            this.loadingService.CloseLoading();
            return;
          }
          this.router.navigate(['/bindingManagement']);

        } else {
          // 查詢個管員 OrganCode
          const organ_import = {
            OrganSno: dialogData.unit_id,
          }
          const organdata = await firstValueFrom(this.commonApiService.get_organ_list_by(organ_import));

          if (!organdata || organdata.length === 0) {
            this.loadingService.CloseLoading();
            return false;
          }

          const organcode = organdata[0].OrganCode;

          // 無帳號先創建個管員資料檔
          const data_import = {
            CREATED_BY: user.account_id,
            LAST_UPDATED_BY: user.account_id,
            UNIT_ID: dialogData.unit_id,
            USERNAME: dialogData.username,
            C_NAME: dialogData.c_name,
            EMAIL: dialogData.username,
            OrganCode: organcode,
            CELLPHONE: '',
            STATUS: 'Y',
            ROLE_TYPE: '7',
            FailedLoginAttempts: 0
          };

          // 儲存個管員資料檔
          const caseData = await this.CreateAccount(data_import);

          if (!caseData) {
            this.loadingService.CloseLoading();
            return;
          }

          // 檢查醫師資料是否存在，不存在則建立
          const doctorInfo = {
            USERNAME: user.useraccount,
            OrganCode: user.userHospcode,
            C_NAME: user.username
          };

          const DoctorData = await firstValueFrom(this.commonApiService.addDoctorData(doctorInfo));

          // 創建綁定資料檔
          const binding_data = {
            HospitalDoctorId: DoctorData.HospitalDoctorId,
            CaseManagerId: caseData.CaseManagerId
          };

          // 儲存綁定資料檔，建立綁定
          const bindingData = await this.CreateBinding(binding_data);

          if (!bindingData) {
            this.loadingService.CloseLoading();
            return;
          }

          this.router.navigate(['/bindingManagement']);
        }
      } catch (error) {
        const errorMessage = this.sweetAlertService.getHttpErrorMessage(error);
        await this.sweetAlertService.showError(`個管員綁定失敗: ${errorMessage}`);
      } finally {
        this.loadingService.CloseLoading();
      }
    } else if (mode === 'edit') {
      const USERNAME = item.username;

      // 檢查個管員資料是否存在
      const CaseData: any = await firstValueFrom(this.commonApiService.getCaseManagerData(USERNAME));
      if (CaseData) {
        const data_import = {
          CaseManagerId: CaseData.CaseManagerId,
          C_NAME: dialogData.c_name,
          OrganCode: dialogData.organcode,
          UNIT_ID: dialogData.unit_id,
          NEW_USERNAME: dialogData.username,
          EMAIL: dialogData.username,
          USERNAME: USERNAME,
          LAST_UPDATED_BY: user.account_id,
          ROLE_TYPE: item.role_type
        };
        const response = await this.UpdateAccount(data_import);
        if (response) {
          this.sweetAlertService.showSuccess(`帳號【${response.user_name}】資料更新成功`);

          //更新查詢結果(刷新頁面)
          this.onSearch()
        }
      }
    }
    return dialogData;
  }
  //#endregion

  //#region 資料儲存
  async CreateAccount(data: any) {
    try {
      const response: any = await firstValueFrom(this.commonApiService.addAccount(data));

      if (response) {
        return response
      } else {
        await this.sweetAlertService.showError(`帳號新增失敗`);
        return null;
      }
    } catch (error) {
      const errorMessage = this.sweetAlertService.getHttpErrorMessage(error);
      await this.sweetAlertService.showError(`帳號新增失敗: ${errorMessage}`);
      return null;
    }
  }

  async UpdateAccount(data: any) {
    try {
      const response: any = await firstValueFrom(this.commonApiService.updateAccount(data));

      if (response) {
        return response
      } else {
        await this.sweetAlertService.showError(`帳號更新失敗`);
        return null;
      }
    } catch (error) {
      const errorMessage = this.sweetAlertService.getHttpErrorMessage(error);
      await this.sweetAlertService.showError(`帳號更新失敗: ${errorMessage}`);
      return null;
    }
  }

  async CreateBinding(data: any) {
    try {
      const response: any = await firstValueFrom(this.commonApiService.creatBinding(data));

      if (response && response.success) {
        await this.sweetAlertService.showSuccess(`個管員${response.message}`);
        return response;
      } else {
        await this.sweetAlertService.showError(`綁定失敗: ${response?.message || '請稍後再試'}`);
        return null;
      }

    } catch (error) {
      const errorMessage = this.sweetAlertService.getHttpErrorMessage(error);
      await this.sweetAlertService.showError(`個管員綁定失敗: ${errorMessage}`);
      return null;
    }
  }
  //#endregion

  //#region 狀態相關功能
  // 開啟原因輸入對話框
  async openReasonModal(item: any, newStatus: '0' | '1') {
    // 如果當前狀態已經是目標狀態，直接返回，不繼續執行
    if (item.status === newStatus) {
      return;
    }

    // 送出前顯示確認對話框
    const result = await this.sweetAlertService.showConfirm(
      '解除確認',
      '請問您確定要解除綁定嗎？'
    );

    if (result.isConfirmed) {
      this.changeStatus(item, newStatus);
    }

  }

  async changeStatus(item: any, newStatus: '0' | '1') {
    const getDate = new Date()

    this.loadingService.OpenLoading();

    try {
      const updateData = {
        BindingId: item.BindingId,
        status: newStatus,
        UnbindingDT: getDate,
        account_id: item.account_id,
        account_status: 'N',
        account_ModifyUser: 1,
        account_note: '系統偵測到該個管員未綁定任何醫師，已自動將其帳號設為停用狀態。'
      };

      await firstValueFrom(this.commonApiService.changeBindingStatus(updateData));

      // 更新前端表格內的狀態，讓 UI 立即變更
      item.status = newStatus;
      item.statusName = newStatus === '1' ? '綁定' : '解除綁定';
      item.UnbindingDT = getDate;

    } catch (error) {
      await this.commonService.handleError(error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case '1':
        return 'text-green'; // 綠色
      case '0':
        return 'text-red'; // 紅色
      default:
        return ''; // 預設無顏色
    }
  }

  //#endregion

  //#region 頁面導向
  PageNavigation(Num: number) {
    // 清除 RouterStrategy 快取
    const reuseStrategy = this.injector.get(RouteReuseStrategy) as RouterStrategy;
    reuseStrategy.clearAllCache();

    if (Num === 1) {
      // 家長申請媒合待收案
      sessionStorage.setItem('ChildCaseQuery', JSON.stringify({ ccase_status: '3', SEQ: [1, 2, 3] }));
      this.router.navigate(['/parentsapply']);
    } else if (Num === 2) {
      // 衛生局指定個案待收案
      sessionStorage.setItem('ChildCaseQuery', JSON.stringify({ ccase_status: '3', SEQ: [4] }));
      this.router.navigate(['/parentsapply']);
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
