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
  caseCloseDate: string = this.getTodayDate();

  item: any;
  mode: string;

  selectedReason: string = '';
  otherReasonText: string = '';

  roleType: string = '';
  user_obj: any = {};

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

      // 帶入資料
      this.caseCloseDate = this.item.CaseEndDate;
      this.selectedReason = this.item.CaseEndReason;
      this.otherReasonText = this.item.CaseEndSummary;

      // 取得縣市地區
      this.getCityArea();

    });
  }

  async onSave() {
    let title = '結案確認';
    let content = '請問您確定要結案嗎？';

    if (this.mode === '2') {
      title = '取消結案確認';
      content = '請問您確定取消要結案嗎？';
    } else {
      if (!this.selectedReason || !this.caseCloseDate) {
        await this.sweetAlertService.showWarning('請選擇結案日期與結案原因');
        return;
      }
      if (this.selectedReason === '0' && !this.otherReasonText.trim()) {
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
        formValues.CaseEndDate = this.caseCloseDate;
        formValues.CaseEndReason = this.selectedReason;
        formValues.CaseEndSummary = this.otherReasonText;
      } else if (this.mode === '2') {
        formValues.CaseEndDate = '';
        formValues.CaseEndReason = '';
        formValues.CaseEndSummary = '';
      }

      formValues.ModifyUserName = user.username;
      formValues.ModifyUserID = user.account_id;
      formValues.ModifyDT = new Date()

      const requestDataArray = [formValues]; // 如果有多筆可以調整為多筆

      await firstValueFrom(this.childCaseService.updateCaseInfo(requestDataArray));

      await this.sweetAlertService.showSuccess('資料變更成功');
      this.onClose()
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
    const city = this.cityAreaA.find(a => a.areaCode === this.item.LivingCityCode)?.areaName || '';
    const area = this.cityAreaB.find(b => b.areaCode === this.item.LivingAreaCode)?.areaName || '';
    return `${city}${area}${this.item.LivingAdress || ''}`;
  }

  getCaseTypeName(value: string): string {
    const matched = this.CASE_SOURCE_list.find(item => item.value === value);
    return matched ? matched.name : '';
  }

  isThreeYearsOldOrMore(): boolean {
    if (!this.item?.BirthDay) return false;

    const birth = new Date(this.item.BirthDay);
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
