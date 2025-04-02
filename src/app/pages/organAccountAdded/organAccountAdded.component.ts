import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CityArea } from '../../../models/city-area.model';
import { AuthService } from '../auth/auth.service';
import { HttpClient } from '@angular/common/http';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LoadingService } from '../../providers/services/loading.service';
import { finalize } from 'rxjs/operators';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { AccountService } from '../../providers/services/account.service';
import { Account } from '../../../models/account.model';

interface CodeDtl {
  name: string;
  value: string;
}

@Component({
  selector: 'app-organAccountAdded',
  templateUrl: './organAccountAdded.component.html',
  styleUrl: './organAccountAdded.component.scss',
})
export class OrganAccountAddedComponent implements OnInit {
  user_obj: any;
  ori_data: any;
  ori_data_save: any;

  selectedTab: string = '0';
  mode: string = '';
  AccountLabel: string = ''; // 動態控制帳號標題文字


  account_id: string | null = null;


  data: any = {};

  UserRoleType_list: CodeDtl[] = [];
  SpecialtyType_list: CodeDtl[] = [];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private activatedRoute: ActivatedRoute,
    private route: ActivatedRoute,
    private router: Router,
    private parentApplyService: ParentApplyService,
    private commonApiService: CommonApiService,
    private authService: AuthService,
    private loadingService: LoadingService,
    private appInitializationService: AppInitializationService,
    private sweetAlertService: SweetAlertService,
    private accountService: AccountService,
  ) {
  }

  //#region 初始化
  async ngOnInit(): Promise<void> {
    this.route.queryParams.subscribe(params => {
      this.mode = params['mode'] || 'edit'; // 預設為編輯模式
    });

    // 初始化登入用戶資料
    this.user_obj = this.authService.get_usr_obj();

    // 從 localStorage 取得資料
    this.account_id = this.accountService.getAccountID();

    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        this.loadingService.OpenLoading();

        // 先取得所有基礎資料
        await Promise.all([
          this.get_code_id('USER_ROLE_TYPE'),
          this.get_code_id('SPECIALTY_TYPE')
        ]);

        // 取得表單資料
        this.ori_data = await this.get_data();

        // 保留原始資料
        this.ori_data_save = { ...this.ori_data };

        // 初始化表單
        await this.form_item_init();

        // 設定表單監聽
        this.form_change();

      } catch (error) {
        console.error('初始化過程中發生錯誤:', error);
      } finally {
        this.loadingService.CloseLoading();
      }
    });
  }
  //#endregion

  //#region 表單功能
  Form: any = this.fb.group({
    role_type: [{ value: '', disabled: false }, Validators.required], // 使用者角色
    organname: [{ value: '', disabled: true }, Validators.required], // 所屬單位
    username: [{ value: '', disabled: false }, Validators.required], // 帳號
    c_name: [{ value: '', disabled: false }, Validators.required], // 姓名
    email: [{ value: '', disabled: false }, Validators.required], //電子信箱
    specialty: [{ value: '', disabled: false }], // 專科別
    otherSpecialty: [{ value: '', disabled: true }], // 專科別
    cellphone: [{ value: '', disabled: false }], // 聯絡電話
    SubSpecialty: [{ value: '', disabled: false }], // 次專科別
    status: [{ value: 'Y', disabled: false }, Validators.required], // 狀態
  });

  async form_item_init() {
    if (!this.ori_data) {
      return;
    }

    // null改空值
    const formattedData = {
      ...this.ori_data,
      specialty: this.ori_data.specialty ? this.ori_data.specialty.toUpperCase() : ''
    };

    // 先使用 patchValue 來更新整個表單
    this.Form.patchValue(formattedData, { emitEvent: false });

  }

  form_change() {
    // 監聽 specialty 設定是否啟用欄位
    this.Form.get('specialty')?.valueChanges.subscribe((option: any) => {
      if (option === '3') {
        this.Form.get('otherSpecialty')?.enable();  // specialty 是 '3' 時啟用
      } else {
        this.Form.get('otherSpecialty')?.disable(); // 其他情況禁用
        this.Form.get('otherSpecialty')?.reset(''); // 禁用時清空內容
      }
    });

    // 監聽 role_type 設定欄位是否設定必填
    this.Form.get('role_type')?.valueChanges.subscribe((option: any) => {
      if (option === '6') {
        this.Form.get('specialty')?.setValidators([Validators.required]);
        this.Form.get('otherSpecialty')?.setValidators([Validators.required]);
      } else {
        this.Form.get('specialty')?.clearValidators();
        this.Form.get('otherSpecialty')?.clearValidators();
      }
    });

    // 監聽 role_type 設定帳號欄位標籤名稱
    this.Form.get('role_type')?.valueChanges.subscribe((option: any) => {
      if (option === '6') {
        this.AccountLabel = '＊醫師證號(帳號)';
      } else if (option === '7') {
        this.AccountLabel = '＊電子信箱(帳號)';
      } else {
        this.AccountLabel = '＊帳號';
      }
    });

    // 更新欄位的驗證狀態
    this.Form.get('specialty')?.updateValueAndValidity();
    this.Form.get('otherSpecialty')?.updateValueAndValidity();

    // 手動設定初始的 AccountLabel，根據 role_type 的預設值
    const initialRoleType = this.Form.get('role_type')?.value;
    if (initialRoleType === '6') {
      this.AccountLabel = '＊醫師證號(帳號)';
    } else if (initialRoleType === '7') {
      this.AccountLabel = '＊電子信箱(帳號)';
    } else {
      this.AccountLabel = '＊帳號';
    }
  }
  //#endregion

  //#region 獲取資料功能
  async get_data() {
    const account_id = this.account_id;

    // 檢查 OrganName 是否為空或 undefined
    if (!account_id) {
      return Promise.resolve({}); // 直接回傳空物件
    }

    const data_import = { account_id };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_list(data_import).subscribe(
        (response: any[]) => { // 直接將 response 視為陣列
          if (Array.isArray(response) && response.length > 0) {
            resolve(response[0]); // 取第一個元素
          } else {
            resolve({}); // 回傳空物件
          }
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  get_code_id(code_id: string) {
    const data_import = {
      CODE_ID: code_id,
    };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_code_id(data_import).subscribe(
        (response: any) => {
          const list = response.map((option: any) => {
            return {
              'name': option.codeDtlDesc,
              'value': option.codeNo,
            }
          });
          if (code_id === 'USER_ROLE_TYPE') {
            this.UserRoleType_list = list;
          } else if (code_id === 'SPECIALTY_TYPE') {
            this.SpecialtyType_list = list;
          }
          resolve('');
        },
        (error) => {
          resolve('');
          console.error('查詢失敗:', error);
        }
      );
    });
  }

  getUserTypeName(): void {
    this.data = this.data.map((item: { role_type: string; }) => {
      const role_type = this.UserRoleType_list.find(type => type.value === item.role_type);
      const role_typeName = role_type ? role_type.name : '-';

      return {
        ...item,
        role_typeName
      }
    });
  }
  //#endregion

  //#region 按鈕相關功能
  async onSave() {

  }

  back() {
    this.router.navigateByUrl('/organContent/accountList');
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

  get pagedData() {
    if (!this.data || this.data.length === 0) return [];  // 如果 `data` 為空，返回空陣列
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.data.slice(startIndex, endIndex);
  }
  //#endregion

  //#region 狀態相關功能
  toggleStatus() {
    const currentStatus = this.Form.get('status')?.value;



    // 限制[醫療院所]無法變更狀態
    let newStatus = 'Y'; // 預設切換為 Y
    if (currentStatus === 'Y') {
      newStatus = 'N';
    } else if (currentStatus === 'N') {
      newStatus = 'L';
    } else if (currentStatus === 'L') {
      newStatus = 'Y';
    }
    this.Form.patchValue({ status: newStatus });

  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'Y': return '啟用';
      case 'N': return '停用';
      case 'L': return '鎖定';
      default: return '未知';
    }
  }

  get StatusControl() {
    return this.Form.get('status');
  }
  //#endregion


}