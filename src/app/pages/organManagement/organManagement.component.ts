import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { CityArea } from '../../../models/city-area.model';
import { HospitalOrgan } from '../../../models/hospital-organ.model'
import { LoadingService } from '../../providers/services/loading.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../auth/auth.service';
import { OrganService } from '../../providers/services/organ.service';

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

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private commonApiService: CommonApiService,
    private parentApplyService: ParentApplyService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private authService: AuthService,
    private organService: OrganService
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
      this.commonApiService.getCityArea().subscribe(
        (data) => {
          this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
          this.cityAreaB = data.filter((options: any) => options.areaType === 'B');

          //this.form_item_init();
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

  form_item_init() {
    const usr = this.authService.get_usr_obj();
    this.Form.controls['city_area_a'].setValue(usr.priorityCitycode);
    this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === usr.priorityCitycode);
  }

  form_change() {
    this.Form.get('city_area_a').valueChanges.subscribe((option: any) => {
      this.city_area_b_list = this.cityAreaB.filter((option1: any) => option1.areaCode.slice(0, 2) === option);
      this.Form.controls['city_area_b'].setValue('')
    });
  }


  Form: any = this.fb.group({
    OrganType: [{ value: '', disabled: false }], // 單位種類
    OrganName: [{ value: '', disabled: false }], // 單位名稱
    city_area_a: [{ value: '', disabled: false }], // 縣市
    city_area_b: [{ value: '', disabled: false }], // 區域
    OrganCode: [{ value: '', disabled: false }], // 單位代碼
    ContactName: [{ value: '', disabled: false }], // 聯絡人姓名
    OrganContactEmail: [{ value: '', disabled: false }, [Validators.email]], //單位信箱
  });

  city_area_b_list: any = [];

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
        if (code_id === 'ORGAN_TYPE') {
          this.OrganType_list = list;
        } else if (code_id === 'ORGAN_STATUS') {
          this.OrganStatus_list = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  onSearch(): void {
    this.data = [];
    this.loadingService.OpenLoading();

    const data_import = this.Form.getRawValue();

    this.commonApiService.get_organ_list_by(data_import).subscribe(
      (response: any) => {
        this.data = response;
        this.getCityAndAreaName();
        this.getOrganStatusName();
        this.getOrganTypeName();
      },
      (error) => {
        console.error('查詢失敗:', error);
      },
      () => {
        this.loadingService.CloseLoading(); // 關閉 Loading
      }
    );
    this.loadingService.CloseLoading();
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

  FromClear() {
    // 重置整個表單
    this.Form.reset();

    // 重新設定 city_area_a 的值
    this.Form.patchValue({
      OrganType: '',
      OrganName: '',
      city_area_a: '',
      city_area_b: '',
      OrganCode: '',
      ContactName: '',
      OrganContactEmail: '',
    });

    // 清空搜尋結果
    this.data = [];
  }

  onAdded() {
    this.organService.clearOrganData(); // 清除 sessionStorage
    this.router.navigate(['/organContent/organModify'], { queryParams: { mode: 'add' } });
  }

  onEdit(item: any) {
    const { OrganName, OrganCode } = item;
  
    // 直接存入 sessionStorage
    this.organService.setOrganName(OrganName);
    this.organService.setOrganCode(OrganCode);
  
    // 直接導航，不傳 `state`
    this.router.navigate(['/organContent/organModify'], { queryParams: { mode: 'edit' } });
  }
  

  getStatusClass(status: string): string {
    switch (status) {
      case '啟用':
        return 'text-green'; // 綠色
      case '停用':
        return 'text-red'; // 紅色
      case '鎖定':
        return 'text-orange'; // 橘色
      default:
        return ''; // 預設無顏色
    }
  }
}
