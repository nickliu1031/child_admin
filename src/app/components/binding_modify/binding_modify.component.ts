import { Component, OnInit, ChangeDetectionStrategy, Inject, ViewChild, ElementRef } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../pages/auth/auth.service';
import { LoadingService } from '../../providers/services/loading.service';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { CommonApiService } from '../../providers/services/common-api.service';
import { IdNumberValidator } from '../../providers/services/verification.service'

interface OrganDtl {
  name: string;
  value: string;
  role: string;
  code: string;
}

@Component({
  selector: 'binding_modify',
  templateUrl: './binding_modify.component.html',
  styleUrls: ['./binding_modify.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BindingModifyComponent implements OnInit {
  user_obj: any;
  ori_data: any;

  organ_list: OrganDtl[] = [];

  showPasswordFields = false;

  mode: 'edit' | 'add' | 'view';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private loadingService: LoadingService,
    private commonApiService: CommonApiService,
    private appInitializationService: AppInitializationService,
    private matDialogRef: MatDialogRef<BindingModifyComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.mode = data.mode;
  }

  //#region 初始化
  async ngOnInit() {
    // 初始化登入用戶資料
    this.user_obj = this.authService.get_usr_obj();
    const user = this.user_obj

    const data = this.data;

    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        // 取得表單資料
        if (data) {
          if (data.mode === 'edit' || data.mode === 'view')
            this.ori_data = await this.get_data();
        }

        // 獲取所屬單位清單
        if (user) {
          this.organ_list = await this.get_organ_data();
        }

        // 初始化表單
        if (this.ori_data) {
          await this.form_item_init();
        }


      } catch (error) {
        console.error('初始化過程中發生錯誤:', error);
      }
    });
  }
  //#endregion

  //#region 表單功能
  Form: any = this.fb.group({
    username: [{ value: '', disabled: false }, [Validators.required, Validators.email]], // 電子信箱
    unit_id: [{ value: null, disabled: false }, Validators.required], // 單位
    c_name: [{ value: '', disabled: false }, Validators.required], // 姓名
    organcode: [{ value: null, disabled: true }] // OrganCode
  });

  async form_item_init() {
    const mode = this.data.mode;

    const patchData = {
      username: this.ori_data.username || '',
      unit_id: this.ori_data.unit_id || '',
      c_name: this.ori_data.c_name || '',
    };

    // 先使用 patchValue 來更新整個表單
    this.Form.patchValue(patchData, { emitEvent: false });

    if (mode === 'view') {
      this.Form.get('username')?.disable({ emitEvent: false });
      this.Form.get('unit_id')?.disable({ emitEvent: false });
      this.Form.get('c_name')?.disable({ emitEvent: false });
    }
  }

  //#endregion

  //#region 獲取資料功能
  async get_data() {
    const account_id = this.data.account_id;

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
  async get_organ_data(): Promise<OrganDtl[]> { // 明確指定回傳 Promise<CodeDtl[]>
    const user = this.user_obj;

    // 檢查 user 是否為空或 undefined
    if (!user) {
      return Promise.resolve([]); // 如果 user 不存在，回傳空的 CodeDtl 陣列
    }

    const data_import = {
      CityCode: user.userCitycode ?? '',
      OrganType: ['2']
    };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_mgmt_Organ_list(data_import).subscribe(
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

  // 取得 OrganCode
  get selectedUnitCode(): string | undefined {
    const selectedValue = this.Form.get('unit_id')?.value;
    return this.organ_list.find(item => item.value === selectedValue)?.code;
  }
  //#endregion

  //#region 按鈕相關功能
  close() {
    return this.matDialogRef.close();
  }

  check_submit() {
    if (!this.Form.valid) {
      return false
    }
    return true
  }

  submit() {
    this.Form.patchValue({
      organcode: this.selectedUnitCode
    });
    const raw = this.Form.getRawValue();
    return this.matDialogRef.close(raw);
  }
  //#endregion

}
