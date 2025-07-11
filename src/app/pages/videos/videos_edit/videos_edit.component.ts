import { Component, OnInit, ChangeDetectionStrategy, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../../pages/auth/auth.service';
import { LoadingService } from '../../../providers/services/loading.service';
import { AppInitializationService } from '../../../providers/services/app-initialization';
import { CommonApiService } from '../../../providers/services/common-api.service';
import { IdNumberValidator } from '../../../providers/services/verification.service';
import { SweetAlertService } from '../../../providers/services/sweetalert.service';
import { HcaService } from '../../../providers/services/hca.service';
import { MoicaService } from '../../../providers/services/moica.service';

@Component({
  selector: 'videos_edit',
  templateUrl: './videos_edit.component.html',
  styleUrls: ['./videos_edit.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class VideosEditComponent implements OnInit {
  user_obj: any;
  ori_data: any;

  showPasswordFields = false;

  baseUrl: string = '';
  import_data: any;

  selected_list = [{
    name: '啟用',
    value: true
  }, {
    name: '未啟用',
    value: false
  }]

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private loadingService: LoadingService,
    private commonApiService: CommonApiService,
    private sweetAlertService: SweetAlertService,
    private appInitializationService: AppInitializationService,
    private hcaService: HcaService,
    private moicaService: MoicaService,
    private matDialogRef: MatDialogRef<VideosEditComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.import_data = data.item;
  }

  //#region 初始化
  async ngOnInit() {

    const pathSegments = window.location.pathname.split('/').filter(Boolean);
    const firstPath = pathSegments[0] || '';
    this.baseUrl = window.location.origin + `/${firstPath}/uploads/videos/`;

    // 初始化登入用戶資料
    this.user_obj = this.authService.get_usr_obj();

    this.appInitializationService.onAppInitialized().subscribe(async () => {
      try {
        this.loadingService.OpenLoading();

        // 初始化表單
        if (this.import_data) {
          await this.form_item_init();
        }
      } catch (error) {
        console.error('初始化過程中發生錯誤:', error);
      } finally {
        this.loadingService.CloseLoading();
      }
    });
  }
  //#endregion

  //#region 表單功能
  // 密碼規則：至少一個小寫、一個大寫、一個數字和一個特殊字元
  passwordPattern: string = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*+]).{8,}$';

  Form: any = this.fb.group({
    video_id: [{ value: -1, disabled: false }, Validators.required],
    video_name: [{ value: '', disabled: false }, Validators.required],
    video_url: ['', [Validators.required]],
    selected: [{ value: true, disabled: false }, [Validators.required]],
    del_flag: [{ value: 'N', disabled: false }],
  });

  async form_item_init() {
    for (const key of Object.keys(this.import_data) as (keyof any)[]) {
      let item = this.import_data[key];
      if (this.Form.controls[key])

        if (key === 'video_url') {
          this.Form.controls[key].disable();
          this.Form.controls[key].setValue(item);

        } else {
          this.Form.controls[key].setValue(item);
        }
    }
  }
  //#endregion

  //#region 獲取資料功能
  async get_data() {
    const account_id = this.user_obj.account_id;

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

  submit(flag: 'D' | 'U') {
    const raw = this.Form.getRawValue();

    if (this.prefile && this.prefile.length > 0) {
      raw.file = this.prefile[0];
    }

    if (flag == 'D') {
      raw.del_flag = 'Y';
    }

    return this.matDialogRef.close(raw);
  }
  //#endregion

  prefile: any;
  onFileChange(e: any) {
    const is_type = e.target.files[0].type;
    const is_size = e.target.files[0].size;

    if (!['video/mp4'].includes(is_type)) {
      this.sweetAlertService.showAlert('error', '失敗', '不支援的格式類型');
      this.Form.controls['file'].setValue('')
      return;
    }

    if (is_size > (1048576 * 20)) {
      this.sweetAlertService.showAlert('error', '失敗', '圖片大小不可大於20MB');
      this.Form.controls['file'].setValue('')
      return;
    }

    if (e.target.files.length > 0) {
      this.prefile = e.target.files;
    }
  }
}
