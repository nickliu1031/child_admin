import { Component, OnInit, ChangeDetectorRef, AfterViewInit  } from '@angular/core';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CityArea } from '../../../models/city-area.model';
import { HospitalOrgan } from '../../../models/hospital-organ.model';
import { HttpClient } from '@angular/common/http';
import { ParentApplyService } from '../../providers/services/parent-apply.service';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-parents-applycontent-HB',
  templateUrl: './parents-applycontent-HB.component.html',
  styleUrl: './parents-applycontent-HB.component.scss',
})
export class ParentsApplycontentHBComponent implements OnInit, AfterViewInit {
  itemData: any;  // 用來儲存傳遞的資料
  cityAreaA: CityArea[] = [];
  cityAreaB: CityArea[] = []; // 儲存 AreaType='B' 的資料
  filteredCityAreaB: CityArea[] = []; //AreaCode 篩選後的 AreaType='B' 的資料
  transferlivingcitycode: string | null = null; // AreaType='A' 的 AreaCode
  transferlivingareacode: string | null = null;
  HospitalOrgan: HospitalOrgan[] = [];

  navigation_state: any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private http: HttpClient,
    private parentApplyService: ParentApplyService,
    private changeDetectorRef: ChangeDetectorRef,
    private commonApiService: CommonApiService,
    private datePipe: DatePipe
  ) {
    const currentNavigation = this.router.getCurrentNavigation();
    // this.navigation_state = this.router.getCurrentNavigation().extras.state['item'] || {};

    if (currentNavigation && currentNavigation.extras && currentNavigation.extras.state) {
     this.navigation_state = currentNavigation.extras.state['item'] || {};
    } else {
     this.navigation_state = {}; 
    }
  }


  applyForm: FormGroup = this.fb.group({
    createdt: [''],
    contaccaseno: [''],
    contactname: [''],
    contacttel: [''],
    kidsbd: [''],
    contactstatus: [''],
    processunit: [''],
    livingcitycode: [''],
    livingareacode: [''],
    kidshospscode: [''],
    kidshospsname: [''],
    transferlivingcitycode: [''],
    transferlivingareacode: [''],
    transferhospscode: [''],
    transferhospsemail: [''],
    transferhospsdt: [''],
    closereason: [''],
    kidspid: [''],
    contactnote: [''],
  });;

  ngOnInit(): void {
    // 呼叫 API 獲取 CityArea 清單
    this.commonApiService.getCityArea().subscribe(
      (data) => {
        // 將資料根據 AreaType 分為 A 和 B
        this.cityAreaA = data.filter((area: any) => area.areaType === 'A');
        this.cityAreaB = data.filter((area: any) => area.areaType === 'B');

        if (this.navigation_state) {
          const CreateDT_YYYYMMDD = this.datePipe.transform(this.navigation_state.CreateDT, 'yyyy-MM-dd')
          const KidsBD_YYYYMMDD = this.datePipe.transform(this.navigation_state.KidsBD, 'yyyy-MM-dd')

          this.onAreaTypeAChange(this.navigation_state.LivingCityCode)
          this.onAreaTypeBChange(this.navigation_state.LivingCityCode)
          this.onHospitalChange(this.navigation_state.LivingCityCode)

          // this.applyForm.patchValue({ transferlivingcitycode: this.navigation_state.LivingCityCode })

          this.applyForm.controls['transferlivingcitycode'].setValue(this.navigation_state.LivingCityCode);




          // 使用 patchValue 更新表單值
          this.applyForm.patchValue({
            createdt: [this.navigation_state.CreateDT || ''],
            contaccaseno: [this.navigation_state.ContacCaseNO || ''],
            contactname: [this.navigation_state.ContactName || ''],
            contacttel: [this.navigation_state.ContactTel || ''],
            kidsbd: [this.navigation_state.KidsBD || ''],
            contactstatus: [this.navigation_state.ContactStatus || ''],
            processunit: [this.navigation_state.ProcessUnit || ''],
            livingcitycode: [this.navigation_state.LivingCityCode || ''],
            livingareacode: [this.navigation_state.LivingAreaCode || ''],
            kidshospscode: [this.navigation_state.KidsHopsCode || ''],
            kidshospsname: [this.navigation_state.KidsHopsName || ''],
            transferlivingcitycode: [this.navigation_state.LivingCityCode || ''],
            transferlivingareacode: [this.navigation_state.LivingAreaCode || ''],
            transferhospscode: [this.navigation_state.TransferHospsCode || ''],
            transferhospsemail: [this.navigation_state.TransferHospsEmail || ''],
            transferhospsdt: [this.navigation_state.TransferHospsDT || ''],
            closereason: [this.navigation_state.CloseReason || ''],
            kidspid: [this.navigation_state.KidsPID || ''],
            contactnote: [this.navigation_state.ContactNote || ''],
          });

          this.changeDetectorRef.detectChanges();
        } else {
          // 如果沒有數據，可能需要其他處理邏輯
          console.log('無法獲取傳遞的數據');
        }

      },
      (error) => {
        console.error('Error fetching city area:', error);
      }
    );

  }

  ngAfterViewInit(): void {
    // 呼叫 API 獲取 CityArea 清單
    this.commonApiService.getCityArea().subscribe(
      (data) => {

        // 將資料根據 AreaType 分為 A 和 B
        this.cityAreaA = data.filter((area: any) => area.areaType === 'A');
        this.cityAreaB = data.filter((area: any) => area.areaType === 'B');

        if (this.navigation_state) {
          const CreateDT_YYYYMMDD = this.datePipe.transform(this.navigation_state.CreateDT, 'yyyy-MM-dd')
          const KidsBD_YYYYMMDD = this.datePipe.transform(this.navigation_state.KidsBD, 'yyyy-MM-dd')

          this.onAreaTypeAChange(this.navigation_state.LivingCityCode)
          // this.onAreaTypeBChange(this.navigation_state.LivingCityCode)
          // this.onHospitalChange(this.navigation_state.LivingCityCode)

          setTimeout(() => {
            // this.applyForm.controls['transferlivingcitycode'].setValue(this.navigation_state.LivingCityCode);

            // 使用 patchValue 更新表單值
            this.applyForm.patchValue({
              createdt: [CreateDT_YYYYMMDD || ''],
              contaccaseno: [this.navigation_state.ContacCaseNO || ''],
              contactname: [this.navigation_state.ContactName || ''],
              contacttel: [this.navigation_state.ContactTel || ''],
              kidsbd: [KidsBD_YYYYMMDD || ''],
              // contactstatus: [this.navigation_state.ContactStatus || ''],
              processunit: [this.navigation_state.ProcessUnit || ''],
              livingcitycode: [this.navigation_state.LivingCityCode || ''],
              livingareacode: [this.navigation_state.LivingAreaCode || ''],
              kidshospscode: [this.navigation_state.KidsHopsCode || ''],
              kidshospsname: [this.navigation_state.KidsHopsName || ''],
              transferlivingcitycode: [this.navigation_state.LivingCityCode || ''],
              transferlivingareacode: [this.navigation_state.LivingAreaCode || ''],
              transferhospscode: [this.navigation_state.TransferHospsCode || ''],
              transferhospsemail: [this.navigation_state.TransferHospsEmail || ''],
              transferhospsdt: [this.navigation_state.TransferHospsDT || ''],
              closereason: [this.navigation_state.CloseReason || ''],
              kidspid: [this.navigation_state.KidsPID || ''],
              contactnote: [this.navigation_state.ContactNote || ''],
            });
          }, 500);




        } else {
          // 如果沒有數據，可能需要其他處理邏輯
          console.log('無法獲取傳遞的數據');
        }

      },
      (error) => {
        console.error('Error fetching city area:', error);
      }
    );
  }

  // 處理表單提交
  onSubmit() {
    if (this.applyForm.valid) {
      const formData = this.applyForm.value;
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

  //當選擇第一層下拉選單 (AreaType='A') 的項目時執行
  onAreaTypeAChange(event: any): void {
    // const target = event.target as HTMLSelectElement; // 將 EventTarget 轉型為 HTMLSelectElement
    const value = event;

    if (value) {
      // this.transferlivingcitycode = value;
      // this.applyForm.patchValue({ transferlivingcitycode: value });
      // 篩選符合的區域並顯示在 citySelectB
      this.filteredCityAreaB = this.cityAreaB.filter((area) =>
        area.areaCode.startsWith(value.substring(0, 2))
      );
      // this.applyForm.patchValue({ transferlivingcitycode: value });
    } else {
      // 重置相關選項和資料
      this.transferlivingcitycode = null;
      this.transferlivingareacode = null;
      this.filteredCityAreaB = [];
      this.HospitalOrgan = [];
      this.applyForm.patchValue({ transferlivingcitycode: null, transferlivingareacode: null, transferhospsname: null });
    }
  }

  onAreaTypeBChange(event: any): void {
    // const target = event.target as HTMLSelectElement;
    const value = event;

    if (value) {
      this.transferlivingareacode = value;
      this.applyForm.patchValue({ transferlivingareacode: value });
      // 呼叫 API 取得符合的 HospitalOrgan 資料
      this.commonApiService.getHospitalOrganByAreaCode(value).subscribe(
        (data: HospitalOrgan[]) => {
          this.HospitalOrgan = data; // 更新醫院機構列表，觸發 hospitalSelect 啟用
        },
        (error) => {
          console.error('Error fetching hospital organs:', error);
        }
      );
      this.applyForm.patchValue({ transferlivingareacode: value });
    } else {
      // 重置醫院機構資料
      this.transferlivingareacode = null;
      this.HospitalOrgan = [];
      this.applyForm.patchValue({ transferlivingareacode: null, transferhospsname: null });
    }
  }


  // 當選擇醫院機構時，更新表單值
  onHospitalChange(event: any): void {
    // const target = event.target as HTMLSelectElement;
    // const value = target.value;
    // const selectedOrganCode = target.value;

    // const target = event.target as HTMLSelectElement;
    const value = event;
    const selectedOrganCode = event;

    //this.contactForm.patchValue({ kidsHopsCode: value || null });
    const selectedOrgan = this.HospitalOrgan.find(organ => organ.OrganCode === selectedOrganCode);

    // 設定選擇的 OrganCode 和 OrganName 到表單中
    if (selectedOrgan) {
      this.applyForm.patchValue({
        transferlivingareacode: selectedOrgan.OrganCode,
        transferhospsname: selectedOrgan.OrganName,
      });
    } else {
      // 如果沒有選擇或選擇清空，重置 transferlivingareacode 和 transferhospsname
      this.applyForm.patchValue({
        transferlivingareacode: null,
        transferhospsname: null,
      });
    }
  }


  onAcceptCase() {
    // 可以在這裡處理收案的邏輯，例如 API 調用等
    Swal.fire('成功', '案件已收案', 'success');
    console.log('案件已收案');
  }

}
