import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CityArea } from '../../../models/city-area.model';
import { HospitalOrgan } from '../../../models/hospital-organ.model'
import { LoadingService } from '../../providers/services/loading.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../auth/auth.service';
import { OrganService } from '../../providers/services/organ.service';
import { AccountService } from '../../providers/services/account.service';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

interface CodeDtl {
  name: string;
  value: string;
}

@Component({
  selector: 'app-organManagement',
  templateUrl: './organManagement.component.html',
  styleUrls: ['./organManagement.component.scss'],

})
export class OrganManagementComponent implements OnInit {
  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  data: HospitalOrgan[] = [];
  user_obj: any = {};

  OrganType_list: CodeDtl[] = [];
  OrganStatus_list: CodeDtl[] = [];
  city_area_b_list: any = [];

  start = false;
  isDialogOpen = false; // 控制彈窗顯示
  selectedOrganType = ''; // 存儲選擇的類別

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
  ) { }

  //#region 初始化
  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.start = true;

      // 初始化登入用戶資料
      this.user_obj = this.authService.get_usr_obj();

      // 呼叫 getCityAreaA 獲取家長居住城市清單
      this.commonApiService.getCityArea().subscribe(
        (data) => {
          this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
          this.cityAreaB = data.filter((options: any) => options.areaType === 'B');

          this.form_item_init();
          this.form_change()
        },
        (error) => {
          console.error('Error fetching cityarea:', error);
        }
      );
      this.get_code_id('ORGAN_TYPE');
      this.get_code_id('ORGAN_STATUS');
    });
  }
  //#endregion

  //#region 表單功能
  Form: any = this.fb.group({
    OrganType: [{ value: '', disabled: false }], // 單位種類
    OrganName: [{ value: '', disabled: false }], // 單位名稱
    city_area_a: [{ value: null, disabled: false }], // 縣市
    city_area_b: [{ value: null, disabled: false }], // 區域
    OrganCode: [{ value: '', disabled: false }], // 單位代碼
    ContactName: [{ value: '', disabled: false }], // 聯絡人姓名
    OrganContactEmail: [{ value: '', disabled: false }, [Validators.email]], //單位信箱
  });

  FromClear() {
    const user = this.user_obj;

    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      OrganType: '',
      OrganName: '',
      city_area_a: null,
      city_area_b: null,
      OrganCode: '',
      ContactName: '',
      OrganContactEmail: '',
    });

    // 清空搜尋結果
    this.data = [];

    // 如果登入者為[衛生局]，Form清除後需要再把縣市塞回去
    if (this.user_obj.role_type === '3' || user.role_type === '4') {
      this.Form.controls['city_area_a'].setValue(user.userCitycode);
    }

    if (this.user_obj.role_type === '5') {
      this.Form.controls['OrganName'].setValue(user.userHospsName);
    }
  }

  form_item_init() {
    const user = this.user_obj;

    // 縣市欄位控制
    if (user.role_type === '3' || user.role_type === '4') {
      this.Form.controls['city_area_a'].disable();
      this.Form.controls['city_area_a'].setValue(user.userCitycode);
      this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === user.userCitycode);
    }

    // 單位名稱控制
    if (user.role_type === '5') {
      this.Form.controls['OrganType'].disable();
      this.Form.controls['OrganName'].disable();
      this.Form.controls['city_area_a'].disable();
      this.Form.controls['city_area_b'].disable();
      this.Form.controls['OrganCode'].disable();
      this.Form.controls['ContactName'].disable();
      this.Form.controls['OrganContactEmail'].disable();
      this.Form.controls['OrganName'].setValue(user.userHospsName);
    }
  }

  form_change() {
    this.Form.get('city_area_a').valueChanges.subscribe((option: any) => {
      this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.Form.controls['city_area_b'].setValue(null)
    });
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
        if (code_id === 'ORGAN_TYPE') {
          this.OrganType_list = list;
        } else if (code_id === 'ORGAN_STATUS') {
          this.OrganStatus_list = list;
        }

        // 限制衛生局不能搜尋到上層單位
        if (this.OrganType_list) {
          if (user.role_type === '3') {
            this.OrganType_list = this.OrganType_list.filter(item => item.value !== "0"); //只查衛生局跟醫療院所
          } else if (user.role_type === '4') {
            this.OrganType_list = this.OrganType_list.filter(item => item.value === "2"); //只查醫療院所
          }
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  getCityAndAreaName(): void {
    this.data = this.data.map((item) => {
      // 找到對應的縣市名稱
      const city = this.cityAreaA.find(city => city.areaCode === item.OrganCityCode);
      const OrganCityName = city ? city.areaName : "-";

      // 找到對應的區域名稱
      const area = this.cityAreaB.find(area => area.areaCode === item.OrganAreaCode);
      const OrganAreaName = area ? area.areaName : "-";

      // 回傳新的物件，包含原始資料與新增的 cityName、areaName
      return {
        ...item,
        OrganCityName,
        OrganAreaName
      };
    });
  }

  getOrganStatusName(): void {
    this.data = this.data.map((item) => {
      const status = this.OrganStatus_list.find(status => status.value === item.OrganStatus);
      const OrganStatusName = status ? status.name : '-';

      return {
        ...item,
        OrganStatusName
      }
    });
  }

  getOrganTypeName(): void {
    this.data = this.data.map((item) => {
      const type = this.OrganType_list.find(type => type.value === item.OrganRole);
      const OrganType = type ? type.name : '-';

      return {
        ...item,
        OrganType
      }
    });
  }
  //#endregion

  //#region 按鈕相關功能
  async onSearch(): Promise<void> {
    //清除舊資料
    this.data = [];
    this.goToFirstPage();

    const user = this.user_obj;

    this.loadingService.OpenLoading();

    try {
      const data_import = this.Form.getRawValue();

      // 帶入查詢類別限制
      if (!data_import.OrganType) {
        if (user.role_type === '3') {
          data_import.OrganType = this.OrganType_list.map(item => item.value);
        } else if ( user.role_type === '4') {
          data_import.OrganType = this.OrganType_list.map(item => item.value);
        }
      }

      const response = await firstValueFrom(this.commonApiService.get_organ_list_by(data_import));
      this.data = response || [];

      this.getCityAndAreaName();
      this.getOrganStatusName();
      this.getOrganTypeName();
    } catch (error) {
      console.error('查詢失敗:', error);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  onAdded() {
    // 清除 sessionStorage
    this.organService.clearOrganInfo();
    this.accountService.clearAccountInfo();

    this.router.navigate(['/organContent/organModify'], { queryParams: { mode: 'add' } });
  }

  onEdit(item: any) {
    this.organService.setOrganInfo({
      OrganName: item.OrganName,
      OrganCode: item.OrganCode,
      OrganSno: item.OrganSno,
      OrganRole: item.OrganRole
    });

    // 直接導航，不傳 `state`
    this.router.navigate(['/organContent/organModify'], { queryParams: { mode: 'edit' } });
  }

  isRoleAllowAdded(): boolean {
    return ['3'].includes(this.user_obj.role_type);
  }

  // 是否顯示啟動停用按鈕
  isRoleAllowButton(item: any): boolean {
    const role = this.user_obj?.role_type;
    if (item.OrganRole === '0') {
      return role !== '1' && role !== '2';
    } else if (item.OrganRole === '1') {
      return role !== '3' && role !== '4';
    } else {
      return role !== '5';
    }
  }
  //#endregion

  //#region 狀態相關功能
  async changeStatusToEnable(item: any) {
    // 如果狀態已經是 'Y'，直接返回，不繼續執行
    if (item.OrganStatus === 'Y') {
      return;
    }

    const OrganStatus = 'Y';
    this.loadingService.OpenLoading();

    try {
      const updateData = {
        OrganCode: item.OrganCode,
        OrganName: item.OrganName,
        OrganStatus: OrganStatus
      };

      await firstValueFrom(this.organService.changeStatus(updateData));

      //發送成功訊息
      // await this.sweetAlertService.showSuccess('變更成功');

      // **更新前端表格內的狀態，讓 UI 立即變更**
      item.OrganStatus = 'Y';
      item.OrganStatusName = '啟用';

    } catch (err) {
      console.error('更新失敗:', err);

      // 錯誤訊息處理
      let errorMessage = '更新過程中發生未知錯誤';
      if (err instanceof HttpErrorResponse) {
        errorMessage = err.error?.message || `HTTP Error: ${err.status}`;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      } else {
        errorMessage = JSON.stringify(err);
      }

      await this.sweetAlertService.showError(`資料更新失敗: ${errorMessage}`);
    } finally {
      this.loadingService.CloseLoading();
    }

  }

  async changeStatusToDisable(item: any) {
    // 如果狀態已經是 'N'，直接返回，不繼續執行
    if (item.OrganStatus === 'N') {
      return;
    }

    const OrganStatus = 'N';

    // 檢查是否已先停用單位底下所有帳號
    const result = await this.checkOrganStatus(item.OrganSno)
    if (result) {
      await this.sweetAlertService.showWarning(
        `發現醫療院所【${item.OrganCode}】尚有啟用中的帳號，<br>無法停用此醫療院所。`
      );
      return;
    }

    this.loadingService.OpenLoading();

    try {
      const updateData = {
        OrganCode: item.OrganCode,
        OrganName: item.OrganName,
        OrganStatus: OrganStatus
      };

      await firstValueFrom(this.organService.changeStatus(updateData));

      //發送成功訊息
      // await this.sweetAlertService.showSuccess('變更成功');

      // **更新前端表格內的狀態，讓 UI 立即變更**
      item.OrganStatus = 'N';
      item.OrganStatusName = '停用';

    } catch (err) {
      console.error('更新失敗:', err);

      // 錯誤訊息處理
      let errorMessage = '更新過程中發生未知錯誤';
      if (err instanceof HttpErrorResponse) {
        errorMessage = err.error?.message || `HTTP Error: ${err.status}`;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      } else {
        errorMessage = JSON.stringify(err);
      }

      await this.sweetAlertService.showError(`資料更新失敗: ${errorMessage}`);
    } finally {
      this.loadingService.CloseLoading();
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case '啟用':
        return 'text-green'; // 綠色
      case '停用':
        return 'text-red'; // 紅色
      default:
        return ''; // 預設無顏色
    }
  }

  // 檢查Account清單是否存在[已啟用]的帳號
  async checkOrganStatus(OrganSno: number): Promise<boolean> {
    const data_import = { OrganSno };

    try {
      const accountList = await firstValueFrom(
        this.commonApiService.get_account_list(data_import)
      );

      if (!Array.isArray(accountList)) {
        console.warn('API 回傳的資料格式錯誤，預期應為陣列:', accountList);
        return false;
      }

      return accountList.some(account => account.status === 'Y');
    } catch (error) {
      console.error('查詢帳號狀態失敗:', error);
      return false;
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
