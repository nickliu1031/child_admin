import { Component, OnInit, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CityArea } from '../../../models/city-area.model';


interface ProgramContent {
  newsId: number;
  title: string;  
  content: string;
  stDt: string;
  edDt: string;
  classCode: string;
  classDesc: string;
  status: string;
  createDt: string;
  createUser: string;
}

const PROGRAM_DATA: ProgramContent[] = [
  {newsId: 1, title: '測試新聞標題', content: '測試新聞內容', stDt: '2024-01-01', edDt: '2024-01-01', classCode: '1', classDesc: '測試新聞類別', status: '1', createDt: '2024-01-01', createUser: 'admin'},
  {newsId: 2, title: '測試新聞標題', content: '測試新聞內容', stDt: '2024-01-01', edDt: '2024-01-01', classCode: '1', classDesc: '測試新聞類別', status: '1', createDt: '2024-01-01', createUser: 'admin'},
  {newsId: 3, title: '測試新聞標題', content: '測試新聞內容', stDt: '2024-01-01', edDt: '2024-01-01', classCode: '1', classDesc: '測試新聞類別', status: '1', createDt: '2024-01-01', createUser: 'admin'},
];

@Component({
  selector: 'app-programContent',
  templateUrl: './programContent.component.html',
  styleUrls: ['./programContent.component.scss'], 
  
})
export class ProgramContentComponent implements OnInit, AfterViewInit {
  programContentForm: FormGroup;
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
    this.programContentForm = this.fb.group({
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

    this.programContentForm = this.fb.group({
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
    this.programContentForm.setControl('roles', this.roles);
  }

  loadCities(): void {
    this.CommonApiService.getCityArea().subscribe(
      (data) => {
        // 將資料根據 AreaType 分為 A 和 B
        this.cityAreaA = data.filter((area : any) => area.areaType === 'A');
        this.cityAreaB = data.filter((area : any) => area.areaType === 'B');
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
    if (this.programContentForm.valid) {
      const formData = this.programContentForm.value;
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
