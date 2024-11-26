import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CommonService } from '../../providers/services/common.service';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { CityArea } from '../../../models/city-area.model';

interface TreeNode<T> {
  data: T;
  children?: TreeNode<T>[];
  expanded?: boolean;
}

interface FSEntry {
  name: string;
  size: string;
  kind: string;
  items?: number;
}

interface CaseItem {
  ContacCaseNO: string;
  ContactName: string;
  KidsBD: Date;
  KidsHopsName: string;
  CreateDT: Date;
  TransferHospsName: string;
  TransferHospsDT: Date;
  ContactStatusDesc: string;
  selected: boolean; // 新增的選擇屬性
}

@Component({
  selector: 'app-parents-apply-HB',
  templateUrl: './parents-apply-HB.component.html',
  styleUrls: ['./parents-apply-HB.component.scss'],

})
export class ParentsApplyHBComponent implements OnInit {
  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];
  //data = []; 
  data = [
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '1',
      ContactName: '王平敏',
      MomIdno: 'F123456789', //母親身分證字號
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01', // 預約狀態
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '01', // 收案狀態
      STATUS_DESC: '已收案'
    },
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '3',
      ContactName: '王平敏',
      MomIdno: 'F123456789',
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01',
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '01',
      STATUS_DESC: '已收案'
    },
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '2',
      ContactName: '王平敏',
      MomIdno: 'F123456789',
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01',
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '02',
      STATUS_DESC: '未能同意收案'
    },
    
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '1',
      ContactName: '王平敏',
      MomIdno: 'F123456789', //母親身分證字號
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01', // 預約狀態
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '01', // 收案狀態
      STATUS_DESC: '已收案'
    },
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '3',
      ContactName: '王平敏',
      MomIdno: 'F123456789',
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01',
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '01',
      STATUS_DESC: '已收案'
    },
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '2',
      ContactName: '王平敏',
      MomIdno: 'F123456789',
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01',
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '02',
      STATUS_DESC: '未能同意收案'
    },
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '1',
      ContactName: '王平敏',
      MomIdno: 'F123456789', //母親身分證字號
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01', // 預約狀態
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '01', // 收案狀態
      STATUS_DESC: '已收案'
    },
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '3',
      ContactName: '王平敏',
      MomIdno: 'F123456789',
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01',
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '01',
      STATUS_DESC: '已收案'
    },
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '2',
      ContactName: '王平敏',
      MomIdno: 'F123456789',
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01',
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '02',
      STATUS_DESC: '未能同意收案'
    },
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '1',
      ContactName: '王平敏',
      MomIdno: 'F123456789', //母親身分證字號
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01', // 預約狀態
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '01', // 收案狀態
      STATUS_DESC: '已收案'
    },
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '3',
      ContactName: '王平敏',
      MomIdno: 'F123456789',
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01',
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '01',
      STATUS_DESC: '已收案'
    },
    {
      ContacCaseNO: '241010P2303003',
      CreateDT: new Date('2022-05-15'),
      VolunteerSort: '2',
      ContactName: '王平敏',
      MomIdno: 'F123456789',
      KidsBD: new Date('2022-05-15'), // 小孩的生日
      KidsHopsName: 'OO診所', // 小孩的醫院名稱
      TransferHospsName: '台北醫院', // 轉院的醫院名稱
      TransferHospsCode: '1234655', // 轉院的醫院代碼
      TransferHospsDT: new Date('2022-05-15'), // 轉院日期
      ContactStatus: '01',
      ContactStatusDesc: '未能同意收案',
      STATUS_OTHER: '員額已滿',
      STATUS: '02',
      STATUS_DESC: '未能同意收案'
    }
  ];

  match_hosp_code_list = [
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
  ];

  select_match_hosp_code_list = [
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
  ];

  application_status_list = [
    {
      name: '預約中',
      value: '0'
    },
    {
      name: '同意收案',
      value: '1'
    },
    {
      name: '未能同意收案',
      value: '2'
    },
    {
      name: '待衛生局媒合',
      value: '3'
    },
    {
      name: '媒合機構尚未確認',
      value: '4'
    },
    {
      name: '終止申請',
      value: '5'
    }
  ]

  ccase_status_list = [
    {
      name: '未收案',
      value: '0'
    },
    {
      name: '已收案',
      value: '1'
    }
  ];

  case_type = [
    {
      name: '新案申請',
      value: '0'
    },
    {
      name: '變更申請',
      value: '1'
    }
  ];

  // 下拉選項綁定的變數
  selectedCity = '0';
  selectedStatus = '0';
  selectedReason = '0';
  startDate: string = '';
  endDate: string = '';
  caseno: string = '';

  constructor(
    private commonApiService: CommonApiService,
    private commonService: CommonService,
    private parentApplyService: ParentApplyService,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    // 呼叫 getCityAreaA 獲取家長居住城市清單
    this.commonApiService.getCityArea().subscribe(
      (data) => {
        this.cityAreaA = data.filter((options: any) => options.areaType === 'A');
        this.cityAreaB = data.filter((options: any) => options.areaType === 'B');

        this.form_item_init()
      },
      (error) => {
        console.error('Error fetching cityarea:', error);
      }
    );
  }


  form_item_init() {
  }

  regex = {
    clinc_code: /^[0-9]{1,5}$/,
    nurse_code: /^[a-zA-Z0-9]{1,20}$/,
    nurse_name: /^[\u4e00-\u9fa5]{1,50}$/,
    nurse_name_eng: /^[a-zA-Z0-9 ]{1,100}$/,
    older_first_age: /^[0-9]{1,3}$/
  };

  Form: any = this.formBuilder.group({
    city_area_a: [''],
    city_area_b: [''],
    match_hosp_city_area_a: [''],
    match_hosp_city_area_b: [''],
    match_hosp_code: [''],
    child_born_sdate: [''],
    child_born_edate: [''],
    application_sdate: [''],
    application_edate: [''],
    application_status: [['']],
    ccase_status: [['0']],
    caseno: [''],
    case_type: [['0']],
    reason_query: [''],
  });

  onSearch(): void {
    // 若某些條件為 0 或者 null，表示不納入篩選條件
    const searchParams: any = {
      LivingAreaCode: this.selectedCity !== '0' ? this.selectedCity : null,
      ContactStatus: this.selectedStatus !== '0' ? this.selectedStatus : null,
      CloseReason: this.selectedReason !== '0' ? this.selectedReason : null,
      startDate: this.startDate ? this.startDate : null,
      endDate: this.endDate ? this.endDate : null,
      caseno: this.caseno ? this.caseno : null

    };

    // 呼叫 API 進行查詢
    this.parentApplyService.search(searchParams).subscribe(
      (response: any) => {
        this.data = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }
}
