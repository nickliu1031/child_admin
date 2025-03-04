import { Component, OnInit, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CityArea } from '../../models/city-area.model';

interface OrganType {
  ORGAN_ID: number;
  ORGAN_NAME: string;
}

@Component({
  selector: 'app-hospital-organ-content',
  templateUrl: './hospital-organ-content.component.html',
  styleUrls: ['./hospital-organ-content.component.scss'],

})
export class HospitalOrganContentComponent implements OnInit, AfterViewInit {
  organForm: FormGroup;
  organId: string | null = null;

  cityAreaA: CityArea[] = []; // 儲存 AreaType='A' 的資料
  cityAreaB: CityArea[] = []; // 儲存 AreaType='B' 的資料
  filteredCityAreaB: CityArea[] = []; //AreaCode 篩選後的 AreaType='B' 的資料
  selectedAreaCodeA: string | null = null; // AreaType='A' 的 AreaCode
  selectedAreaCodeB: string | null = null;
  villages: any[] = []; // 里資料
  hosp_organ: any[] = []; //組織

  organTypes = [
    { ORGAN_ID: 'organ1', CODE_DESC: '心臟' },
    { ORGAN_ID: 'organ2', CODE_DESC: '肝臟' },
    { ORGAN_ID: 'organ3', CODE_DESC: '腎臟' },
    { ORGAN_ID: 'organ4', CODE_DESC: '肺臟' },
    { ORGAN_ID: 'organ5', CODE_DESC: '角膜' },
  ];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    private CommonApiService: CommonApiService,
  ) {
    this.organForm = this.fb.group({
      HOSPITAL_CODE: [''],
      HOSPITAL_NAME: [''],
      DOCTOR_NAME: [''],
      EMAIL: [''],
      DOCTOR_PHONE: [''],
      HOSPITAL_ADDR: [''],
      CNTCODE: [''],
      TWNSPCODE: [''],
      VILGCODE: [''],
      STATUS: ['1'], // default為 "是"
    });
  }

  ngOnInit(): void {
    this.organId = this.route.snapshot.paramMap.get('id');
    if (this.organId) {
      // 此處可實現載入器官資料的邏輯
    }
    this.loadCities(); // 加載縣市選項


    //模擬醫事司
    this.hosp_organ = [
      { organValue: 'H001', organName: '管理中心', parent: null },
      { organValue: 'H002', organName: '新北市衛生局', parent: 'H001' },
      { organValue: 'H003', organName: 'XX診所', parent: 'H002' },
      { organValue: 'H004', organName: 'XX診所', parent: 'H002' },
      { organValue: 'H005', organName: '台北市衛生局', parent: 'H001' },
      { organValue: 'H006', organName: 'XX診所', parent: 'H005' },
      { organValue: 'H007', organName: 'XX診所', parent: 'H005' },
      // 其他醫事司...
    ];

  }

  getOrganHierarchy(organ: any): string {
    let hierarchy = organ.organName;
    let parent = this.hosp_organ.find(x => x.organValue === organ.parent);
    while (parent) {
      hierarchy = parent.organName + ' / ' + hierarchy;
      parent = this.hosp_organ.find(x => x.organValue === parent.parent);
    }
    return hierarchy;
  }

  ngAfterViewInit(): void {
    //this.getOrganTypes();
  }

  // getOrganTypes(): void {
  //   this.organForm.setControl('organTypes', this.organTypes);
  // }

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
    if (cityCode) {
      this.organForm.patchValue({ CNTCODE: cityCode });
      this.filteredCityAreaB = this.cityAreaB.filter((area) =>
        area.areaCode.startsWith(cityCode.substring(0, 2))
      );
    }
  }

  onAreaChange(event: any): void {
    const areaCode = event.target ? event.target.value : event;
    // 此處可實現區域變更的邏輯
  }

  onSubmit(): void {
    if (this.organForm.valid) {
      const formData = this.organForm.value;
      // 此處可實現表單提交的邏輯
      console.log('提交表單資料:', formData);
      alert('器官資料已更新');
    }
  }

  onSend() {
    if (this.organForm.valid) {
      const formData = this.organForm.value;
      console.log('已提交資料:', formData);
      alert('新增成功');
    }
  }
}