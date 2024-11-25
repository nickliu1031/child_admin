import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonApiService } from '../../providers/services/common-api.service';
import { CityArea } from '../../../models/city-area.model';
import { HospitalOrgan } from '../../../models/hospital-organ.model';
import { HttpClient } from '@angular/common/http';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { application } from 'express';

interface ProcessingUnit {
  value: string;
  name: string;
}

interface cities {
  value: string;
  name: string;
}

interface districts {
  value: string;
  name: string;
}

interface hospitals {
  value: string;
  name: string;
}

@Component({
  selector: 'app-parents-applycontent',
  templateUrl: './parents-applycontent.component.html',
  styleUrl: './parents-applycontent.component.scss',
})
export class ParentsApplycontentComponent implements OnInit {
  // itemData: any;  // 用來儲存傳遞的資料
  // cityAreaA: CityArea[] = [];
  // cityAreaB: CityArea[] = []; // 儲存 AreaType='B' 的資料
  // filteredCityAreaB: CityArea[] = []; //AreaCode 篩選後的 AreaType='B' 的資料
  // transferlivingcitycode: string | null = null; // AreaType='A' 的 AreaCode
  // transferlivingareacode: string | null = null;
  // HospitalOrgan: HospitalOrgan[] = [];

  // navigation_state: any;

  // constructor(
  //   private router: Router,
  //   private fb: FormBuilder,
  //   private http: HttpClient,
  //   private parentApplyService: ParentApplyService,
  //   private changeDetectorRef: ChangeDetectorRef,
  //   private commonApiService: CommonApiService,
  //   private datePipe: DatePipe
  // ) {
  //   const currentNavigation = this.router.getCurrentNavigation();
  //   // this.navigation_state = this.router.getCurrentNavigation().extras.state['item'] || {};

  //   if (currentNavigation && currentNavigation.extras && currentNavigation.extras.state) {
  //    this.navigation_state = currentNavigation.extras.state['item'] || {};
  //   } else {
  //    this.navigation_state = {}; 
  //   }
  // }


  // applyForm: FormGroup = this.fb.group({
  //   createdt: [''],
  //   contaccaseno: [''],
  //   contactname: [''],
  //   contacttel: [''],
  //   kidsbd: [''],
  //   contactstatus: [''],
  //   processunit: [''],
  //   livingcitycode: [''],
  //   livingareacode: [''],
  //   kidshospscode: [''],
  //   kidshospsname: [''],
  //   transferlivingcitycode: [''],
  //   transferlivingareacode: [''],
  //   transferhospscode: [''],
  //   transferhospsemail: [''],
  //   transferhospsdt: [''],
  //   closereason: [''],
  //   kidspid: [''],
  //   contactnote: [''],
  // });;

  // ngOnInit(): void {
  //   // 呼叫 API 獲取 CityArea 清單
  //   this.commonApiService.getCityArea().subscribe(
  //     (data) => {
  //       // 將資料根據 AreaType 分為 A 和 B
  //       this.cityAreaA = data.filter((area: any) => area.areaType === 'A');
  //       this.cityAreaB = data.filter((area: any) => area.areaType === 'B');

  //       if (this.navigation_state) {
  //         const CreateDT_YYYYMMDD = this.datePipe.transform(this.navigation_state.CreateDT, 'yyyy-MM-dd')
  //         const KidsBD_YYYYMMDD = this.datePipe.transform(this.navigation_state.KidsBD, 'yyyy-MM-dd')

  //         this.onAreaTypeAChange(this.navigation_state.LivingCityCode)
  //         this.onAreaTypeBChange(this.navigation_state.LivingCityCode)
  //         this.onHospitalChange(this.navigation_state.LivingCityCode)

  //         // this.applyForm.patchValue({ transferlivingcitycode: this.navigation_state.LivingCityCode })

  //         this.applyForm.controls['transferlivingcitycode'].setValue(this.navigation_state.LivingCityCode);




  //         // 使用 patchValue 更新表單值
  //         this.applyForm.patchValue({
  //           createdt: [this.navigation_state.CreateDT || ''],
  //           contaccaseno: [this.navigation_state.ContacCaseNO || ''],
  //           contactname: [this.navigation_state.ContactName || ''],
  //           contacttel: [this.navigation_state.ContactTel || ''],
  //           kidsbd: [this.navigation_state.KidsBD || ''],
  //           contactstatus: [this.navigation_state.ContactStatus || ''],
  //           processunit: [this.navigation_state.ProcessUnit || ''],
  //           livingcitycode: [this.navigation_state.LivingCityCode || ''],
  //           livingareacode: [this.navigation_state.LivingAreaCode || ''],
  //           kidshospscode: [this.navigation_state.KidsHopsCode || ''],
  //           kidshospsname: [this.navigation_state.KidsHopsName || ''],
  //           transferlivingcitycode: [this.navigation_state.LivingCityCode || ''],
  //           transferlivingareacode: [this.navigation_state.LivingAreaCode || ''],
  //           transferhospscode: [this.navigation_state.TransferHospsCode || ''],
  //           transferhospsemail: [this.navigation_state.TransferHospsEmail || ''],
  //           transferhospsdt: [this.navigation_state.TransferHospsDT || ''],
  //           closereason: [this.navigation_state.CloseReason || ''],
  //           kidspid: [this.navigation_state.KidsPID || ''],
  //           contactnote: [this.navigation_state.ContactNote || ''],
  //         });

  //         this.changeDetectorRef.detectChanges();
  //       } else {
  //         // 如果沒有數據，可能需要其他處理邏輯
  //         console.log('無法獲取傳遞的數據');
  //       }

  //     },
  //     (error) => {
  //       console.error('Error fetching city area:', error);
  //     }
  //   );

  // }

  // ngAfterViewInit(): void {
  //   // 呼叫 API 獲取 CityArea 清單
  //   this.commonApiService.getCityArea().subscribe(
  //     (data) => {

  //       // 將資料根據 AreaType 分為 A 和 B
  //       this.cityAreaA = data.filter((area: any) => area.areaType === 'A');
  //       this.cityAreaB = data.filter((area: any) => area.areaType === 'B');

  //       if (this.navigation_state) {
  //         const CreateDT_YYYYMMDD = this.datePipe.transform(this.navigation_state.CreateDT, 'yyyy-MM-dd')
  //         const KidsBD_YYYYMMDD = this.datePipe.transform(this.navigation_state.KidsBD, 'yyyy-MM-dd')

  //         this.onAreaTypeAChange(this.navigation_state.LivingCityCode)
  //         // this.onAreaTypeBChange(this.navigation_state.LivingCityCode)
  //         // this.onHospitalChange(this.navigation_state.LivingCityCode)

  //         setTimeout(() => {
  //           // this.applyForm.controls['transferlivingcitycode'].setValue(this.navigation_state.LivingCityCode);

  //           // 使用 patchValue 更新表單值
  //           this.applyForm.patchValue({
  //             createdt: [CreateDT_YYYYMMDD || ''],
  //             contaccaseno: [this.navigation_state.ContacCaseNO || ''],
  //             contactname: [this.navigation_state.ContactName || ''],
  //             contacttel: [this.navigation_state.ContactTel || ''],
  //             kidsbd: [KidsBD_YYYYMMDD || ''],
  //             // contactstatus: [this.navigation_state.ContactStatus || ''],
  //             processunit: [this.navigation_state.ProcessUnit || ''],
  //             livingcitycode: [this.navigation_state.LivingCityCode || ''],
  //             livingareacode: [this.navigation_state.LivingAreaCode || ''],
  //             kidshospscode: [this.navigation_state.KidsHopsCode || ''],
  //             kidshospsname: [this.navigation_state.KidsHopsName || ''],
  //             transferlivingcitycode: [this.navigation_state.LivingCityCode || ''],
  //             transferlivingareacode: [this.navigation_state.LivingAreaCode || ''],
  //             transferhospscode: [this.navigation_state.TransferHospsCode || ''],
  //             transferhospsemail: [this.navigation_state.TransferHospsEmail || ''],
  //             transferhospsdt: [this.navigation_state.TransferHospsDT || ''],
  //             closereason: [this.navigation_state.CloseReason || ''],
  //             kidspid: [this.navigation_state.KidsPID || ''],
  //             contactnote: [this.navigation_state.ContactNote || ''],
  //           });
  //         }, 500);




  //       } else {
  //         // 如果沒有數據，可能需要其他處理邏輯
  //         console.log('無法獲取傳遞的數據');
  //       }

  //     },
  //     (error) => {
  //       console.error('Error fetching city area:', error);
  //     }
  //   );
  // }

  // // 處理表單提交
  // onSubmit() {
  //   if (this.applyForm.valid) {
  //     const formData = this.applyForm.value;
  //     const data = {
  //       ContactStatus: formData.contactstatus,
  //       ContactNote: formData.contactnote,
  //       CloseReason: formData.closereason,
  //       TransferHospsCode: formData.transferhospscode,
  //       TransferHospsName: formData.transferhospsname,
  //       ProcessUnit: formData.processunit,
  //       KidsPID: formData.kidspid,
  //     };

  //     // 
  //     this.http.post<{ ContacCaseNO: string }>(
  //       'http://localhost:3000/applyjoincontact/update',
  //       data
  //     ).subscribe(
  //       (response) => {
  //         const { ContacCaseNO } = response;

  //         // 顯示彈出訊息
  //         alert(`案件編號：${ContacCaseNO} 儲存完成!`);

  //       },
  //       (error) => {
  //         console.error('提交資料失敗', error);
  //         if (error.status === 400) {
  //           console.error('錯誤詳情:', error.error);
  //         }
  //       }
  //     );

  //   }
  // }

  // //當選擇第一層下拉選單 (AreaType='A') 的項目時執行
  // onAreaTypeAChange(event: any): void {
  //   // const target = event.target as HTMLSelectElement; // 將 EventTarget 轉型為 HTMLSelectElement
  //   const value = event;

  //   if (value) {
  //     // this.transferlivingcitycode = value;
  //     // this.applyForm.patchValue({ transferlivingcitycode: value });
  //     // 篩選符合的區域並顯示在 citySelectB
  //     this.filteredCityAreaB = this.cityAreaB.filter((area) =>
  //       area.areaCode.startsWith(value.substring(0, 2))
  //     );
  //     // this.applyForm.patchValue({ transferlivingcitycode: value });
  //   } else {
  //     // 重置相關選項和資料
  //     this.transferlivingcitycode = null;
  //     this.transferlivingareacode = null;
  //     this.filteredCityAreaB = [];
  //     this.HospitalOrgan = [];
  //     this.applyForm.patchValue({ transferlivingcitycode: null, transferlivingareacode: null, transferhospsname: null });
  //   }
  // }

  // onAreaTypeBChange(event: any): void {
  //   // const target = event.target as HTMLSelectElement;
  //   const value = event;

  //   if (value) {
  //     this.transferlivingareacode = value;
  //     this.applyForm.patchValue({ transferlivingareacode: value });
  //     // 呼叫 API 取得符合的 HospitalOrgan 資料
  //     this.commonApiService.getHospitalOrganByAreaCode(value).subscribe(
  //       (data: HospitalOrgan[]) => {
  //         this.HospitalOrgan = data; // 更新醫院機構列表，觸發 hospitalSelect 啟用
  //       },
  //       (error) => {
  //         console.error('Error fetching hospital organs:', error);
  //       }
  //     );
  //     this.applyForm.patchValue({ transferlivingareacode: value });
  //   } else {
  //     // 重置醫院機構資料
  //     this.transferlivingareacode = null;
  //     this.HospitalOrgan = [];
  //     this.applyForm.patchValue({ transferlivingareacode: null, transferhospsname: null });
  //   }
  // }


  // // 當選擇醫院機構時，更新表單值
  // onHospitalChange(event: any): void {
  //   // const target = event.target as HTMLSelectElement;
  //   // const value = target.value;
  //   // const selectedOrganCode = target.value;

  //   // const target = event.target as HTMLSelectElement;
  //   const value = event;
  //   const selectedOrganCode = event;

  //   //this.contactForm.patchValue({ kidsHopsCode: value || null });
  //   const selectedOrgan = this.HospitalOrgan.find(organ => organ.OrganCode === selectedOrganCode);

  //   // 設定選擇的 OrganCode 和 OrganName 到表單中
  //   if (selectedOrgan) {
  //     this.applyForm.patchValue({
  //       transferlivingareacode: selectedOrgan.OrganCode,
  //       transferhospsname: selectedOrgan.OrganName,
  //     });
  //   } else {
  //     // 如果沒有選擇或選擇清空，重置 transferlivingareacode 和 transferhospsname
  //     this.applyForm.patchValue({
  //       transferlivingareacode: null,
  //       transferhospsname: null,
  //     });
  //   }
  // }

  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = [];

  hosp_code_list = [
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
  ];

  select_hosp_code_list = [
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
  ];

  doc_code_list = [
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
    { "OrganSno": 1, "OrganCode": "3539051390", "OrganCode2": "3539051390", "OrganName": "土庫台全診所", "OrganShortName": "土庫台全診所", "OrganLevel": "", "OrganRole": "", "OrganTel": "05-6629666", "OrganCityCode": "39", "OrganAreaCode": "3905", "ZipCode": "633", "OrganAddress": "中正路110號", "ContactName": "林妍芳", "ContactJobTitle": "行政人員", "OrganContactTel": "", "OrganContactEmail": "", "OrganContactOther": "", "OrganStatus": null, "ContactDoctorMail": "", "ParentID": "", "IsMedicalInstitutionTel": "", "IsMedicalInstitutionMail": "", "ContactDoctorName": "", "IsOther": "", "IsDoctorMail": "", "PreProcess": " ", "PreCancel": " ", "OwnerPID": "", "OwnerPName": "陳關中", "OwnerPJobTitle": "醫師", "OwnerPMail": "", "OwnerCertificateCode": null, "OwnerCertificateID": null, "OwnerCertificateNo": null, "OpenApprID": null, "OpenApprNo": null, "OpenApprDT": null, "OpenLicID": null, "OpenLicNo": null, "OpenLicDT": null, "MulaseFlag": null, "QualStartDate": null, "QualEndDate": null, "CreateDT": null, "ModifyDT": null, "ModifyUser": null },
  ];

  select_doc_code_list = [
    {
      doc_code: '12346',
      doc_name: '林醫師',
    },
    {
      doc_code: '12346',
      doc_name: '林醫師',
    },
    {
      doc_code: '12346',
      doc_name: '林醫師',
    },
    {
      doc_code: '12346',
      doc_name: '林醫師',
    }
  ];

  parentApplyForm!: FormGroup;
  cities: cities[] = []; // 縣市資料
  districts: districts[] = []; // 區域資料
  hospitals: hospitals[] = []; // 醫院資料
  processingUnits: ProcessingUnit[] = []; // 處理單位選項
  showRejectionReason: boolean = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private commonApiService: CommonApiService
  ) { }

  ngOnInit(): void {
    this.parentApplyForm = this.fb.group({
      caseNumber: ['241010P2303003', Validators.required], // 預設案件編號

      contactRelation: ['', [Validators.required]], //聯絡人關系
      contactName: ['', [Validators.required]], //聯絡人姓名
      momNationality: ['0', [Validators.required]], //媽媽身分證國籍
      momIdno: ['', [Validators.required]], //媽媽身分證字號
      contactPhone: ['', [Validators.required]], //聯絡人手機
      contactEmail: ['', [Validators.required]], //聯絡人信箱
      isborn: [0, [Validators.required]], //是否出生

      childBornDate: ['2022-05-15', Validators.required], // 預產日期
      childName: ['陳曉婷', Validators.required], // 預設幼兒姓名
      childId: ['G232267866', Validators.required], // 預設幼兒身分證號碼
      childBirthDate: ['2022-05-15', Validators.required], // 預設幼兒出生日期
      multipleBirths: ['N', Validators.required], // 預設是否為多胞胎（否）
      birthOrder: [0, Validators.required], // 預設同胎次序
      childCity: ['新北市'], // 預設幼兒現居城市
      childDistrict: ['三重區'], // 預設幼兒現居區域
      childAddress: ['中山路三段123號11樓之2', Validators.required], // 預設幼兒詳細地址
      childRegCity: ['新北市'], // 預設幼兒戶籍城市
      childRegDistrict: ['三重區'], // 預設幼兒戶籍區域
      childRegAddress: ['中山路三段123號11樓之2'], // 預設幼兒戶籍地址

      hosp_city_area_a: [0, Validators.required], // 幼兒專責院所 市
      hosp_city_area_b: [0, Validators.required], // 幼兒專責院所 區
      hosp_code: [0, Validators.required], // 幼兒專責院所
      childDoc: [0, Validators.required], // 幼兒專責醫師
      application_status: [0, Validators.required], // 申請狀態
      application_status_desc: ['申請中', Validators.required], // 申請狀態描述
      rejectionReasonDesc: ['', Validators.maxLength(4000)], // 未能同意收案原因

      newRejectionReason: [''], // 不收案原因，初始為空
      newRejectionReasonDesc: ['', Validators.maxLength(4000)], // 未能同意收案原因
    });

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

  contactRelation_list = [
    {
      name: '母親',
      value: ''
    },
    {
      name: '父親',
      value: ''
    },
    {
      name: '(外)祖父母',
      value: ''
    },
    {
      name: '其他監護人',
      value: ''
    },
    {
      name: '主責社工',
      value: ''
    },
    {
      name: '其他',
      value: ''
    }
  ]

  Nationality_list = [
    {
      name: '本國籍',
      value: '0'
    },
    {
      name: '外國籍',
      value: '1'
    }
  ];

  // 當選擇縣市改變時，根據選擇的城市載入對應的區域
  onCityChange(event: any) {
    const selectedCity = event.target.value;
    if (selectedCity === 'taipei') {
      this.districts = [
        { value: 'datong', name: '大同區' },
        { value: 'songshan', name: '松山區' }
      ];
    } else if (selectedCity === 'newTaipei') {
      this.districts = [
        { value: 'banqiao', name: '板橋區' },
        { value: 'sanchong', name: '三重區' }
      ];
    }
    // 重置區域和醫院選項
    this.parentApplyForm.get('districtCode')?.setValue('');
    this.hospitals = [];
  }

  // 當選擇區域改變時，載入對應的醫院資料
  onAreaChange(event: any) {
    const selectedDistrict = event.target.value;
    if (selectedDistrict) {
      // 根據區域載入醫院
      this.hospitals = [
        { value: 'childrensHospital', name: '台北兒童醫院' },
        { value: 'taipeiGeneral', name: '台北總醫院' }
      ];
    }
    this.parentApplyForm.get('hospitalCode')?.setValue('');
  }

  // 儲存按鈕事件

  // // 處理表單提交
  onSubmit() {
    if (this.parentApplyForm.valid) {
      const formData = this.parentApplyForm.value;
      const data = {
        ContactStatus: formData.contactstatus,
        ContactNote: formData.contactnote,
        CloseReason: formData.closereason,
        TransferHospsCode: formData.transferhospscode,
        TransferHospsName: formData.transferhospsname,
        ProcessUnit: formData.processunit,
        KidsPID: formData.kidspid,
      };

      // 
      this.http.post<{ ContacCaseNO: string }>(
        'http://192.168.60.4:3000/applyjoincontact/update',
        data
      ).subscribe(
        (response) => {
          const { ContacCaseNO } = response;

          // 顯示彈出訊息
          alert(`案件編號：${ContacCaseNO} 儲存完成!`);

        },
        (error) => {
          console.error('提交資料失敗', error);
          if (error.status === 400) {
            console.error('錯誤詳情:', error.error);
          }
        }
      );

    }
  }

  onAcceptCase() {
    // 可以在這裡處理收案的邏輯，例如 API 調用等
    console.log('案件已收案');
    // 跳回上一頁
    this.router.navigateByUrl('/parentsapply');
  }

  // 點擊不收案按鈕事件
  onRejectCase() {
    this.showRejectionReason = true; // 顯示不收案原因輸入框
  }

  back() {
    this.router.navigateByUrl('/parentsapply');
  }
  // 提交不收案原因
  onSubmitRejectionReason() {
    const reason = this.parentApplyForm.get('rejectionReason')?.value;
    if (reason) {
      // 處理不收案邏輯，例如調用 API 提交原因
      console.log('不收案原因:', reason);
      this.showRejectionReason = false; // 提交後隱藏輸入框

      // 跳回上一頁
      this.router.navigateByUrl('/parentsapply');
    } else {
      alert('請輸入不收案原因');
    }
  }
}
