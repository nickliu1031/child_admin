import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonService } from '../../providers/services/common.service';
import { CommonApiService } from '../../providers/services/common-api.service';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { AuthService } from '../../pages/auth/auth.service';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { CityArea } from '../../../models/city-area.model';
import { firstValueFrom } from 'rxjs';
import { ChildCaseService } from '../../providers/services/child-case.service'
import { SweetAlertService } from '../../providers/services/sweetalert.service'


interface CodeDtl {
  name: string;
  value: string;
}

@Component({
  selector: 'app-case-closeed',
  templateUrl: './case-closeed.component.html',
  styleUrls: ['./case-closeed.component.scss']
})
export class CaseCloseedComponent {
  CaseEndDate: string = this.getTodayDate();
  CaseEndReason: string = '';
  CaseEndSummary: string = '';

  item: any;
  mode: string;

  refDescription: string = '通知函(新生兒轉介卡)';

  roleType: string = '';
  user_obj: any = {};
  ori_data: any;
  childinfo: any = {};

  CASE_SOURCE_Specify: CodeDtl[] = [];
  CASE_SOURCE_All: CodeDtl[] = [];
  CASE_SOURCE_list: CodeDtl[] = [];

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  constructor(
    public dialogRef: MatDialogRef<CaseCloseedComponent>,
    private commonApiService: CommonApiService,
    private commonService: CommonService,
    private appInitializationService: AppInitializationService,
    private authService: AuthService,
    private formBuilder: FormBuilder,
    private childCaseService: ChildCaseService,
    private sweetAlertService: SweetAlertService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.item = data.item;
    this.mode = data.mode;
  }

  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {

      // 初始化用戶資料
      this.user_obj = this.authService.get_usr_obj();
      this.roleType = this.user_obj.role_type;

      // 取得幼兒資料
      this.ori_data = await this.get_data();

      // 資料整理
      this.childinfo = {
        CaseType: this.ori_data.CaseType,
        ReferralFileName: this.ori_data.ReferralFileName,
        KidsName: this.ori_data.KidsName,
        ChildIdno: this.ori_data.ChildIdno,
        ChildSex: this.ori_data.ChildSex,
        BirthDay: this.ori_data.BirthDay,
        ContactName: this.ori_data.ContactName,
        ContactIdno: this.ori_data.ContactIdno,
        ContactTel: this.ori_data.ContactTel,
      }

      if (this.mode === '2') {
        // this.CaseEndDate = this.ori_data.CaseEndDate;
        this.CaseEndDate = this.ori_data.CaseEndDate.substring(0, 10);
        this.CaseEndReason = this.ori_data.CaseEndReason;
        this.CaseEndSummary = this.ori_data.CaseEndSummary;
      }

      // 取得縣市地區
      this.getCityArea();

    });
  }

  async get_data() {
    const CaseID = this.item.CaseID;

    if (!CaseID) {
      return Promise.resolve({}); // 直接回傳空物件
    }

    return new Promise((resolve, reject) => {
      this.childCaseService.getCaseInfo(CaseID).subscribe({
        next: (response: any) => {
          if (response) {
            resolve(response);
          } else {
            resolve({});
          }
        },
        error: (error: any) => {
          reject(error);
        }
      });
    });
  }

  getFilePath(fileName: string | null | undefined): string {
    if (!fileName || fileName.trim() === '') {
      return ''; // 或者返回預設路徑
    }

    const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.bmp'];
    const lastDotIndex = fileName.lastIndexOf('.');

    // 如果沒有找到 "." 或檔名結構不合預期，直接返回預設路徑
    if (lastDotIndex === -1) {
      console.warn('File has no extension:', fileName);
      return `/admin/uploads/referralcard/File/${fileName}`;
    }

    const fileExtension = fileName.slice(lastDotIndex).toLowerCase();

    if (imageExtensions.includes(fileExtension)) {
      return `/admin/uploads/referralcard/Image/${fileName}`;
    }

    // 預設為 PDF 的路徑
    return `/admin/uploads/referralcard/File/${fileName}`;
  }

  async onSave() {
    let title = '結案確認';
    let content = '請問您確定要結案嗎？';

    if (this.mode === '2') {
      title = '取消結案確認';
      content = '請問您確定取消要結案嗎？';
    } else {
      if (!this.CaseEndReason || !this.CaseEndDate) {
        await this.sweetAlertService.showWarning('請選擇結案日期與結案原因');
        return;
      }
      if (this.CaseEndReason === '0' && !this.CaseEndSummary.trim()) {
        await this.sweetAlertService.showWarning('請填寫其他原因');
        return;
      }
    }

    const result = await this.sweetAlertService.showConfirm(title, content);

    if (!result.isConfirmed) {
      return;
    }

    try {
      const formValues = this.item;
      const user = this.user_obj;

      if (this.mode === '1') {
        formValues.CaseEndDate = this.CaseEndDate;
        formValues.CaseEndReason = this.CaseEndReason;
        formValues.CaseEndSummary = this.CaseEndSummary;
      } else if (this.mode === '2') {
        formValues.CaseEndDate = null;
        formValues.CaseEndReason = null;
        formValues.CaseEndSummary = null;
      }

      formValues.ModifyUserName = user.username;
      formValues.ModifyUserID = user.account_id;
      formValues.ModifyDate = new Date()

      const requestDataArray = [formValues]; // 如果有多筆可以調整為多筆

      await firstValueFrom(this.childCaseService.updateChildInfo(requestDataArray));

      await this.sweetAlertService.showSuccess('資料變更成功');
      this.dialogRef.close('refresh');
    } catch (error) {
      console.error('更新失敗', error);
      await this.sweetAlertService.showError('資料變更失敗，請稍後再試');
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }

  getCityArea() {
    // 呼叫 getCityAreaA 獲取家長居住城市清單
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

  getFullAddress(): string {
    if (!this.ori_data) return '';

    const city = this.cityAreaA.find(a => a.areaCode === this.ori_data.LivingCityCode)?.areaName || '';
    const area = this.cityAreaB.find(b => b.areaCode === this.ori_data.LivingAreaCode)?.areaName || '';
    return `${city}${area}${this.ori_data.LivingAdress || ''}`;
  }

  getCaseTypeName(value: string): string {
    const matched = this.CASE_SOURCE_list.find(item => item.value === value);
    return matched ? matched.name : '';
  }

  isThreeYearsOldOrMore(): boolean {
    if (!this.childinfo?.BirthDay) return false;

    const birth = new Date(this.childinfo.BirthDay);
    const today = new Date();

    const age =
      today.getFullYear() - birth.getFullYear() -
      (today.getMonth() < birth.getMonth() ||
        (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate()) ? 1 : 0);

    return age >= 3;
  }

  private getTodayDate(): string {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = (today.getMonth() + 1).toString().padStart(2, '0');
    const dd = today.getDate().toString().padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
}
