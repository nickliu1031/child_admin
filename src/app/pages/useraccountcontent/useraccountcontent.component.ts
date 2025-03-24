import { Component, OnInit, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CityArea } from '../../../models/city-area.model';


interface Role {
  ROLE_ID: number;
  ROLE_NAME: string;
}

@Component({
  selector: 'app-useraccountcontent',
  templateUrl: './useraccountcontent.component.html',
  styleUrls: ['./useraccountcontent.component.scss'],

})
export class UseraccountcontentComponent implements OnInit, AfterViewInit {
  //測試用
  // selectedTab: string = 'ManagementCenter';
  selectedTab: string = 'HealthBureau';
  // selectedTab: string = 'Hospital';

  accountForm: FormGroup;
  accountId: string | null = null;

  cityAreaA: CityArea[] = []; // 儲存 AreaType='A' 的資料
  cityAreaB: CityArea[] = []; // 儲存 AreaType='B' 的資料
  filteredCityAreaB: CityArea[] = []; //AreaCode 篩選後的 AreaType='B' 的資料
  selectedAreaCodeA: string | null = null; // AreaType='A' 的 AreaCode
  selectedAreaCodeB: string | null = null;
  villages: any[] = []; // 里資料
  //roles: any[] = []; // 角色列表
  roles = [
    { ROLE_ID: 'role1', CODE_DESC: '管理端' },
    { ROLE_ID: 'role2', CODE_DESC: '衛生局端' },
    { ROLE_ID: 'role3', CODE_DESC: '醫療院所端' },

  ];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    private CommonApiService: CommonApiService,
  ) {
    this.accountForm = this.fb.group({
      USERNAME: [''],
      C_NAME: [''],
      IDNO: [''],
      EMAIL: [''],
      CELLPHONE: [''],
      ADDR: [''],
      CNTCODE: [''],
      //TWNSPCODE: [''],
      VILGCODE: [''],
      STATUS: ['1'], // default為 "是"
      //roles: this.fb.group({}) 
    });

    this.accountForm = this.fb.group({
      STATUS: ['1'] // 預設選擇「是」
    });
  }

  ngOnInit(): void {
    this.accountId = this.route.snapshot.paramMap.get('id');
    if (this.accountId) {
      //this.loadAccountData();
      //this.getRoles();
    }
    //this.getRoles();
    this.loadCities(); // 加載縣市選項
  }

  parentApplyForm: any = this.fb.group({
    UserName: [{ value: '', disabled: false }, Validators.required], // 帳號
    Website: [{ value: '', disabled: false }, Validators.required], // 縣市網站連結

    OrganCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構代碼
    OrganName: [{ value: '', disabled: false }, Validators.required], // 醫事機構名稱
    OrganShortName: [{ value: '', disabled: false }, Validators.required], // 醫事機構簡稱
    OrganTel: [{ value: '', disabled: false }, Validators.required], // 醫事機構電話
    OrganContactEmail: [{ value: '', disabled: false }, [Validators.required, Validators.email]], //醫事機構信箱
    livingCityCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構城市
    livingAreaCode: [{ value: '', disabled: false }, Validators.required], // 醫事機構區域
    livingAdress: [{ value: '', disabled: false }, Validators.required], // 醫事機構詳細地址
    OrganStatus: [{ value: '', disabled: false }, [Validators.required]], // 醫事機構狀態
    ContactName: [{ value: '', disabled: false }, [Validators.required]], // 聯絡人姓名
    ContactJobTitle: [{ value: '', disabled: false }, Validators.required], // 聯絡人職稱
    OrganContactTel: [{ value: '', disabled: false }, [Validators.required]], // 聯絡人電話
    IsMedicalInstitutionMail: [{ value: '', disabled: false }, [Validators.required, Validators.email]], // 聯絡人信箱    
    OrganLevel: [{ value: '', disabled: false }, [Validators.required]], // 醫療院所層級
    OwnerPName: [{ value: '', disabled: false }], // 負責人姓名
    PreProcess: [{ value: true, disabled: false }], // 是否為預防接種合約醫療院所
    isPreventiveCareHosp: [{ value: true, disabled: false }], // 是否為兒童預防保健特約院所
    QualStartDate: [{ value: '', disabled: false }], // 醫院評鑑合格校期(起)
    QualEndDate: [{ value: '', disabled: false }], // 醫院評鑑合格校期(訖)
    CreateUser: [{ value: '劉先生', disabled: false }, Validators.required], // 建立人員
    CreateDT: [{ value: '2025/2/27 18:00:00', disabled: false }, Validators.required], // 建立時間
    ModifyUser: [{ value: '劉先生', disabled: false }, Validators.required], // 最後異動人員
    ModifyDT: [{ value: '2025/2/27 18:00:00', disabled: false }, Validators.required], // 最後異動時間
  });

  ngAfterViewInit(): void {
    // this.accountId = this.route.snapshot.paramMap.get('id');
    // if (this.accountId) {
    //   //this.loadAccountData();
    //   this.getRoles();
    // }
    this.getRoles();
  }

  // loadAccountData(): void {
  //   this.http.get(`/admin/api/account/${this.accountId}`).subscribe((account: any) => {
  //     this.accountForm.patchValue({
  //       USERNAME: account.USERNAME,
  //       C_NAME: account.C_NAME,
  //       IDNO: account.IDNO,
  //       EMAIL: account.EMAIL,
  //       CELLPHONE: account.CELLPHONE,
  //       ADDR: account.ADDR,
  //       CNTCODE: account.CNTCODE,
  //       //TWNSPCODE: account.TWNSPCODE,
  //       VILGCODE: account.VILGCODE,
  //     });

  //     //this.onCityChange(account.CNTCODE); // 區資料
  //     //this.onAreaChange(account.TWNSPCODE); // 里資料
  //   });
  // }

  getRoles(): void {
    // this.http.get<Role[]>('/admin/api/roles').subscribe((roles: Role[]) => {
    //   this.roles = roles;
    //   const roleGroup = this.fb.group({});

    //   roles.forEach((role) => {
    //     roleGroup.addControl(role.ROLE_ID.toString(), this.fb.control(false));
    //   });

    //   this.accountForm.setControl('roles', roleGroup);

    //   // 加載指定的帳號角色
    //   this.http.get<Role[]>(`/admin/api/account/${this.accountId}/roles`).subscribe((assignedRoles: Role[]) => {
    //     assignedRoles.forEach((role) => {
    //       this.accountForm.controls['roles'].get(role.ROLE_ID.toString())?.setValue(true);
    //     });
    //   });
    // });


    // this.http.get('/admin/api/roles').subscribe((roles: any) => {
    //   this.roles = roles;
    //   const roleGroup = this.fb.group({});

    //   roles.forEach((role: any) => {
    //     roleGroup.addControl(role.ROLE_ID, this.fb.control(false));
    //   });

    //   // 將 roles 動態添加到表單中
    //   this.accountForm.setControl('roles', roleGroup);
    // });
    //this.accountForm.setControl('roles', roleGroup);
    this.accountForm.setControl('roles', this.roles);
  }

  loadCities(): void {
    this.CommonApiService.getCityArea().subscribe(
      (data) => {
        // 將資料根據 AreaType 分為 A 和 B
        this.cityAreaA = data.filter((area: any) => area.areaType === 'A');
        this.cityAreaB = data.filter((area: any) => area.areaType === 'B');
      },
      (error) => {
        console.error('Error fetching city area:', error);
      }
    );
  }

  onCityChange(event: any): void {
    const cityCode = event.target ? event.target.value : event;
    // if (cityCode) {
    //   this.accountForm.patchValue({ CNTCODE: cityCode });
    //   this.filteredCityAreaB = this.cityAreaB.filter((area) =>
    //     area.areaCode.startsWith(cityCode.substring(0, 2))
    //   );
    // }
    // this.http.get(`/admin/api/cityarea/${cityCode}/areas`).subscribe((areas: any) => {
    //   this.cityAreaB = areas;
    //   this.villages = []; // 清空里資料
    //   //this.accountForm.controls['TWNSPCODE'].setValue('');
    //   //this.accountForm.controls['VILGCODE'].setValue('');
    // });


  }

  onAreaChange(event: any): void {
    const areaCode = event.target ? event.target.value : event;
    //無"里"清單先mark
    // this.http.get(`/admin/api/areas/${areaCode}/villages`).subscribe((villages: any) => {
    // this.villages = villages;
    //   this.accountForm.controls['VILGCODE'].setValue('');
    // });
  }

  onSubmit(): void {
    if (this.accountForm.valid) {
      const formData = this.accountForm.value;
      this.http.post(`/admin/api/account/${this.accountId}/update`, formData).subscribe(
        (response) => {
          alert('帳號資料已更新');
        },
        (error) => {
          console.error('儲存失敗', error);
        }
      );
    }
  }
}
