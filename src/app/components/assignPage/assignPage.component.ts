import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonService } from '../../providers/services/common.service';
import { FormBuilder } from '@angular/forms';
import { AuthService } from '../../pages/auth/auth.service';
import { OrganService } from '../../providers/services/organ.service';
import { AccountService } from '../../providers/services/account.service';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CityArea } from '../../../models/city-area.model';
import { ChildCaseService } from '../../providers/services/child-case.service'
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { LoadingService } from '../../providers/services/loading.service';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';

interface OrganDtl {
  name: string;
  value: string;
  role: string;
  code: number;
}

@Component({
  selector: 'app-assignPage',
  templateUrl: './assignPage.component.html',
  styleUrls: ['./assignPage.component.scss']
})
export class AssignPageComponent {
  user_obj: any;
  ori_data: any;

  organ_list: OrganDtl[] = [];
  doctor_list: OrganDtl[] = [];

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  showPasswordFields = false;
  isChecked = false;



  constructor(
    public dialogRef: MatDialogRef<AssignPageComponent>,
    private commonService: CommonService,
    private authService: AuthService,
    private organService: OrganService,
    private accountService: AccountService,
    private commonApiService: CommonApiService,
    private childCaseService: ChildCaseService,
    private sweetAlertService: SweetAlertService,
    private loadingService: LoadingService,
    private router: Router,
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public data: { list: any[] }
  ) { }

  async ngOnInit(): Promise<void> {
    // 初始化登入用戶資料
    this.user_obj = this.authService.get_usr_obj();
    const user = this.user_obj

    // 取得縣市地區
    this.get_city_area_code()

    // 獲取所屬單位清單
    if (user) {
      this.organ_list = await this.get_data();
    }

    // 欄位處理
    this.form_item_init()
    this.form_change()

  }

  async form_item_init() {
    const caseData: any = this.data.list

    if (!caseData) return;

    // 帶入資料
    if (!caseData.fh_ID) {
      this.Form.get('fh_ContactName')?.setValue(caseData.bn_NBMOTHERNAME);
      this.Form.get('fh_ContactTel')?.setValue(caseData.bn_NBMOLITEL);
    } else {
      this.Form.patchValue(caseData, { emitEvent: false });
    }

    if (this.Form.get('fh_TransMedicalInstitutionCode')?.value) {
      const tmiicode = this.Form.get('fh_TransMedicalInstitutionCode')?.value;
      const organ: any = this.organ_list.find(item => item.code === tmiicode);
      const organValue = organ ? organ.value : null;

      if (organValue) {
        this.doctor_list = await this.get_doctor(organValue);
      } else {
        this.doctor_list = [];
      }
    }

    // Name 轉 Code
    if (this.Form.get('fh_TransDoctorName')?.value) {
      const tdname = this.Form.get('fh_TransDoctorName')?.value;
      const selectedDoctor: any = this.doctor_list.find(item => item.name === tdname);
      if (selectedDoctor) {
        this.Form.get('DoctorCode')?.setValue(selectedDoctor.value);
      }
    }


  }

  form_change() {
    this.Form.get('fh_TransMedicalInstitutionCode')?.valueChanges.subscribe(async (organCode: number) => {
      if (organCode) {
        this.Form.get('DoctorCode')?.setValue(null);
        // 這裡用 code 去 organ_list 找出對應的 value
        const organ: any = this.organ_list.find(item => item.code === organCode);
        const organValue = organ ? organ.value : null;

        if (organValue) {
          this.doctor_list = await this.get_doctor(organValue);
        } else {
          this.doctor_list = [];
        }
      } else {
        this.doctor_list = [];
        this.Form.get('DoctorCode')?.setValue(null);
      }
    });

    // Code 轉 Name
    this.Form.get('DoctorCode')?.valueChanges.subscribe((selectedValue: string) => {
      const selectedDoctor = this.doctor_list.find(item => item.value === selectedValue);
      if (selectedDoctor) {
        // 你也可以把 doctor name 存到元件變數或做其他事
        this.Form.get('fh_TransDoctorName')?.setValue(selectedDoctor.name);
      } else {
        this.Form.get('fh_TransDoctorName')?.setValue(null);
      }
    });
  }

  async get_city_area_code() {
    return new Promise((resolve) => {
      this.commonApiService.getCityArea().subscribe(
        (data) => {
          this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
          this.cityAreaB = data.filter((options: any) => options.areaType === 'B');
          resolve('');
        },
        (error) => {
          console.error('CityArea search error:', error);
          resolve('');
        }
      );
    })
  }

  async get_data(): Promise<OrganDtl[]> { // 明確指定回傳 Promise<CodeDtl[]>
    const user = this.user_obj;

    // 檢查 user 是否為空或 undefined
    if (!user) {
      return Promise.resolve([]); // 如果 user 不存在，回傳空的 CodeDtl 陣列
    }

    let OrganType: string[] = [];

    if (user.role_type !== '5' || user.role_type !== '6' || user.role_type !== '7') {
      OrganType = ['2'];
    }

    let data_import: any;

    if (user.role_type === '1' || user.role_type === '2') {
      data_import = {
        OrganType: OrganType
      };
    } else if (user.role_type === '3' || user.role_type === '4') {
      data_import = {
        CityCode: user.userCitycode ?? '',
        OrganType: OrganType
      };
    }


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

  async get_doctor(Sno: number): Promise<OrganDtl[]> { // 明確指定回傳 Promise<CodeDtl[]>
    // 檢查 user 是否為空或 undefined
    if (!Sno) {
      return Promise.resolve([]); // 如果 user 不存在，回傳空的 CodeDtl 陣列
    }

    const data_import = {
      OrganSno: Sno
    };

    return new Promise((resolve, reject) => {
      this.commonApiService.get_account_mgmt_Doctor_list(data_import).subscribe(
        (response: any[]) => {
          if (Array.isArray(response) && response.length > 0) {
            const codeDtlArray: OrganDtl[] = response.map(item => ({
              name: item.C_NAME,
              value: item.ACCOUNT_ID,
              role: item.ROLE_TYPE,
              code: item.USERNAME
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

  onClose(): void {
    this.dialogRef.close();
  }

  //#region 表單功能
  Form: any = this.fb.group({
    fh_ContactName: [{ value: '', disabled: false }], // 家長姓名
    fh_ContactTel: [{ value: null, disabled: false }], // 聯絡電話
    fh_ContactParent: [{ value: false, disabled: false }], // 聯絡情形
    fh_ContactParentMemo: [{ value: null, disabled: false }], // 聯繫備註
    fh_CaseMemoForAreaSpec: [{ value: null, disabled: false }], // 個案備註
    fh_TransMedicalInstitutionCode: [{ value: null, disabled: false }], // 院所代碼
    fh_TransDoctorName: [{ value: null, disabled: false }], // 醫師名稱
    DoctorCode: [{ value: null, disabled: false }], // 醫師代碼
  });
  //#endregion

  getAgeString(value: string) {
    const age = this.commonService.getAgeString(value)
    return age;
  }

  async onAssign() {
    const formValues = this.Form.getRawValue();

    // 取得MID
    const tmiicode = this.Form.get('fh_TransMedicalInstitutionCode')?.value;
    const organ: any = this.organ_list.find(item => item.code === tmiicode);
    const organValue = organ ? organ.value : null;

    // 取得OwnerID
    const tdname = this.Form.get('fh_TransDoctorName')?.value;
    const doctor: any = this.doctor_list.find(item => item.name === tdname);
    const doctorValue = doctor ? doctor.value : null;

    const data: any = {
      ContactName: formValues.fh_ContactName,
      ContactTel: formValues.fh_ContactTel,
      ContactParent: formValues.fh_ContactParent,
      ContactParentMemo: formValues.fh_ContactParentMemo,
      CaseMemoForAreaSpec: formValues.fh_CaseMemoForAreaSpec,
      TransMedicalInstitutionCode: formValues.fh_TransMedicalInstitutionCode,
      TransDoctorName: formValues.fh_TransDoctorName,
      IsAssign: true,
      IsTemp: false,
      MID: organValue,
      OwnerID: doctorValue
    }

    const user = this.user_obj
    const caseData: any = this.data.list

    const zipCode = this.cityAreaB.find(b => b.areaCode === caseData.lbw_County_1)?.zipCode || '';
    const value = Number(caseData.bn_NBTI_SU);

    if (caseData.fh_ID) {
      data.CaseID = caseData.fh_ID;
      data.ModifyDate = new Date();
      data.ModifyUserID = user.account_id;
      data.ModifyUserName = user.username;
    } else {
      data.CreateDate = new Date();
      data.CreateUserID = user.account_id;
      data.CreateUserName = user.username;
      data.MotherName = caseData.bn_NBMOTHERNAME;
      data.MotherScCode = caseData.bn_NBMID; //母親身分證
      data.BirthDay = caseData.bn_NBBIRTHDAY; //幼兒生日
      data.MultipleBirths = caseData.bn_NBTI === "單胎" ? '1' : '2';
      data.Fetus = isNaN(value) ? null : (value - 1).toString();
      data.Sex = caseData.bn_NBSEX === "男生" ? '1' : '2';
      data.City = caseData.lbw_County_1.substring(0, 2);
      data.Country = caseData.lbw_County_1;
      data.ZipCode = zipCode;
      data.Address = caseData.lbw_Address_1;
      data.Name = caseData.lbw_CaseName;
      data.Types = '2';
      data.Types_Sub = '5';
    }

    try {
      // ✅ 呼叫 API 傳送到後端
      const requestDataArray = [data]; // 如果有多筆可以調整為多筆
      await firstValueFrom(this.childCaseService.updateCaseInfo(requestDataArray));
      this.router.navigate(['/admin/LBWInfantMgmt']);

      await this.sweetAlertService.showSuccess('個案已派送完成');
    } catch (error) {
      console.error('個案已派送失敗:', error);
      await this.sweetAlertService.showError('個案已派送失敗');
    } finally {
      this.loadingService.CloseLoading();
    }
    this.dialogRef.close('refresh');

  }

  async onSave() {

    this.loadingService.OpenLoading();

    const formValues = this.Form.getRawValue();

    const data: any = {
      ContactName: formValues.fh_ContactName,
      ContactTel: formValues.fh_ContactTel,
      ContactParent: formValues.fh_ContactParent,
      ContactParentMemo: formValues.fh_ContactParentMemo,
      CaseMemoForAreaSpec: formValues.fh_CaseMemoForAreaSpec,
      TransMedicalInstitutionCode: formValues.fh_TransMedicalInstitutionCode,
      TransDoctorName: formValues.fh_TransDoctorName,
    }

    const user = this.user_obj
    const caseData: any = this.data.list

    const zipCode = this.cityAreaB.find(b => b.areaCode === caseData.lbw_County_1)?.zipCode || '';
    const value = Number(caseData.bn_NBTI_SU);

    if (caseData.fh_ID) {
      data.ID = caseData.fh_ID;
      data.ModifyDate = new Date();
      data.ModifyUserID = user.account_id;
      data.ModifyUserName = user.username;
      data.Types = '2';
      data.Types_Sub = '5';
    } else {
      data.CreateDate = new Date();
      data.CreateUserID = user.account_id;
      data.CreateUserName = user.username;
      data.MotherName = caseData.bn_NBMOTHERNAME;
      data.MotherScCode = caseData.bn_NBMID; //母親身分證
      data.BirthDay = caseData.bn_NBBIRTHDAY; //幼兒生日
      data.MultipleBirths = caseData.bn_NBTI === "單胎" ? '1' : '2';
      data.Fetus = isNaN(value) ? null : (value - 1).toString();
      data.IsTemp = true;
      data.Sex = caseData.bn_NBSEX === "男生" ? '1' : '2';
      data.City = caseData.lbw_County_1.substring(0, 2);
      data.Country = caseData.lbw_County_1;
      data.ZipCode = zipCode;
      data.Address = caseData.lbw_Address_1;
      data.Name = caseData.lbw_CaseName;
      data.ContactTypes = '1',
      data.Types = '2';
      data.Types_Sub = '5';
    }

    try {
      // ✅ 呼叫 API 傳送到後端
      const requestDataArray = [data]; // 如果有多筆可以調整為多筆
      await firstValueFrom(this.childCaseService.updateCaseInfo(requestDataArray));
      this.router.navigate(['/admin/LBWInfantMgmt']);

      await this.sweetAlertService.showSuccess('資料已暫存');
    } catch (error) {
      console.error('資料暫存失敗:', error);
      await this.sweetAlertService.showError('資料暫存失敗');
    } finally {
      this.loadingService.CloseLoading();
    }
    this.dialogRef.close('refresh');
  }

  getCityName(code: string) {
    // 取前兩碼
    const cityCode = code.substring(0, 2);
    // 在 this.cityAreaA 找對應的縣市
    const city = this.cityAreaA.find(item => item.areaCode === cityCode);
    // 回傳縣市名稱，找不到就回傳空字串或自訂提示
    return city ? city.areaName : '';
  }

}
