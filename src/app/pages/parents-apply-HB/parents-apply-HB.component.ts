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

  match_hosp_code_list = [];
  reserve_status_list = [];
  ccase_status_list = [];
  case_kind = [];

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

        this.form_item_init();
        this.form_change()
      },
      (error) => {
        console.error('Error fetching cityarea:', error);
      }
    );
    this.get_code_id('CONTACT_STATUS');
    this.get_code_id('CASE_ACCEPT_LIST_STATUS');
    this.get_code_id('CASE_KIND');
  }

  form_item_init() {
  }

  form_change() {
    this.Form.valueChanges.subscribe((values: any) => {
      const { match_hosp_city_area_a, match_hosp_city_area_b } = values;

      if (match_hosp_city_area_a && match_hosp_city_area_b) {
        this.search_match_hosp_code();
      }

    });

    this.Form.get('match_hosp_city_area_a').valueChanges.subscribe((option: any) => {
      this.Form.controls['match_hosp_code'].setValue('')
    });

    this.Form.get('match_hosp_city_area_b').valueChanges.subscribe((option: any) => {
      this.Form.controls['match_hosp_code'].setValue('')
    });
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
    reserve_status: [[]],
    ccase_status: [[]],
    caseno: [''],
    case_kind: [[]],
    reason_query: [''],
  });

  get_code_id(code_id: string) {
    const data_import = {
      CODE_ID: code_id,
    };

    this.commonApiService.get_code_id(data_import).subscribe(
      (response: any) => {
        const list = response.map((option: any) => {
          return {
            'name': option.codeDtlDesc,
            'value': option.codeNo,
          }
        });
        if (code_id === 'CONTACT_STATUS') {
          this.reserve_status_list = list;
        } else if (code_id === 'CASE_ACCEPT_LIST_STATUS') {
          this.ccase_status_list = list;
        } else if (code_id === 'CASE_KIND') {
          this.case_kind = list;
        }
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  onSearch(): void {
    const form_values = this.Form.getRawValue();


    this.parentApplyService.search(form_values).subscribe(
      (response: any) => {
        this.data = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }

  search_match_hosp_code() {
    const data_import = {
      cityCode: this.Form.controls['match_hosp_city_area_a'].value,
      areaCode: this.Form.controls['match_hosp_city_area_b'].value
    };

    this.commonApiService.get_hosp_list(data_import).subscribe(
      (response: any) => {
        this.match_hosp_code_list = response; // 將查詢結果賦值到 data 中，顯示在表格內
      },
      (error) => {
        console.error('查詢失敗:', error);
      }
    );
  }
}
