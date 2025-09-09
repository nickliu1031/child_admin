import { Component, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonApiService } from '../../providers/services/common-api.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ChildCaseService } from './../../providers/services/child-case.service'
import { SweetAlertService } from './../../providers/services/sweetalert.service'
import { Validators } from '@angular/forms';
import dayjs from 'dayjs';
import { CommonService } from '../../providers/services/common.service'

@Component({
  selector: 'app-child-health-record',
  templateUrl: './child-health-record.component.html',
  styleUrl: './child-health-record.component.scss',

})
export class ChildHealthRecordComponent {
  start = true;
  tabs = '1';
  selectedTab = '';
  mode: string = '';
  CaseInfo: any;

  VISIT_DISTANCE_LIST = [];

  healthData: any = null;
  AgeRange = '';
  Questionslength: number = 0;

  //表單類別
  // Form!: FormGroup;
  today = new Date().toISOString().split('T')[0];
  form: any;

  questions = [
    {
      "code": "1",
      "text": "直著抱時，頸部已經挺直，且頭可左右自由轉動嗎？",
      "checked": false,
      "color": "#000000"
    },
    {
      "code": "2",
      "text": "俯臥時，會用兩隻前臂支撐將頭抬高至90度嗎？",
      "checked": false,
      "color": "#000000"
    }
  ]


  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private commonApiService: CommonApiService,
    private childCaseService: ChildCaseService,
    private sweetAlertService: SweetAlertService,
    private fb: FormBuilder,
    private commonService: CommonService,
    private dialogRef: MatDialogRef<ChildHealthRecordComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  async ngOnInit() {
    this.start = true;
    this.CaseInfo = this.childCaseService.getChildCaseInfo();

    if (this.data.mode === 'add') {
      // ➕ 新增：取得空白表單
      const visit: any = await this.get_visit_form();
      this.healthData = visit[0];
    } else if (this.data.mode === 'edit') {
      // ✏️ 編輯：直接用傳入的資料
      this.healthData = this.data.FormItem;
    }

    // 建立表單
    // this.Form = this.initForm(this.healthData);

    // 取得下拉選單等共用資料
    await Promise.all([
      this.get_code_id('VISIT_DISTANCE')
    ]);

    // 填入共用個案資料
    if (this.CaseInfo) {
      this.Form.patchValue(this.CaseInfo);
    }

    if (this.data.mode === 'edit') {
      this.Form.patchValue(this.healthData);

      this.getQuestionslength();




      this.Form.get('Questions')?.setValue(this.questions);
    } else if (this.data.mode === 'add') {
      this.Form.get('VisitDate')?.setValue(this.data.healthData);
      this.Form.get('VisitDistance')?.setValue('1');
    }

    // 訂閱表單變化
    this.form_change();


  }

  // 欄位訂閱
  form_change() {
    // 根據FormNO，自動更新標題
    const formNo = this.healthData.FormNo

    const title = this.getRecordTitle(formNo);
    this.Form.get('RecordTitle')?.setValue(title);

    // 計算年紀
    const age = this.getAgeString(this.Form.get('BirthDay')?.value);
    this.Form.get('age')?.setValue(age);
  }

  getQuestionslength() {
    const q = this.questions.length

    console.log(q)

    this.Questionslength = 2 + q
    console.log(this.Questionslength)

  }

  //#region 取得資料
  // 取得訪視表單
  async get_visit_form() {

    const data_import = {
      mode: this.data.mode
    };

    return new Promise((resolve, reject) => {
      this.childCaseService.getVisitForm(data_import).subscribe({
        next: (response: any) => {
          if (Array.isArray(response)) {
            resolve(response); // 直接回傳整個陣列
          } else {
            resolve([]); // 若不是陣列就回傳空陣列
          }
        },
        error: (error: any) => {
          reject(error);
        }
      });
    });
  }

  //#region 欄位功能
  Form: any = this.fb.group({
    FuncDate: [{ value: '', disabled: true }],
    Name: [{ value: '', disabled: true }],
    PersonalID: [{ value: '', disabled: true }],
    Phone1: [{ value: '', disabled: true }],
    Birthday: [{ value: '', disabled: true }],
    Age: [{ value: '', disabled: true }],
    PrematureYear: [{ value: '', disabled: true }],
    PrematureMonth: [{ value: '', disabled: true }],
    PrematureDate: [{ value: '', disabled: true }],
    Sex: [{ value: '', disabled: true }],
    Address: [{ value: '', disabled: true }],
    Height: [{ value: '', disabled: true }],
    HeightPercent: [{ value: '', disabled: true }],
    Weight: [{ value: '', disabled: true }],
    WeightPercent: [{ value: '', disabled: true }],
    Head: [{ value: '', disabled: true }],
    HeadPercent: [{ value: '', disabled: true }],
    HealthResult: [{ value: '', disabled: false }],
    GrowCheck: [{ value: '', disabled: false }],
    GrowResult: [{ value: '', disabled: false }],
    BodyCheck: [{ value: '', disabled: false }],
    BodyResult: [{ value: '', disabled: false }],
    DevelopCheck: [{ value: '', disabled: false }],
    DevelopResult: [{ value: '', disabled: false }],
    GrowType1: [{ value: null, disabled: false }],
    GrowType2: [{ value: null, disabled: false }],
    GrowType3: [{ value: null, disabled: false }],
    GrowReason: [{ value: '', disabled: false }],
    BobyType1: [{ value: null, disabled: false }],
    BobyType1Text: [{ value: '', disabled: false }],
    BobyType2: [{ value: null, disabled: false }],
    BobyType3: [{ value: null, disabled: false }],
    BobyType4: [{ value: null, disabled: false }],
    BobyReason: [{ value: '', disabled: false }],
    Question7: [{ value: null, disabled: false }],
    Question8: [{ value: null, disabled: false }],
    Question9: [{ value: null, disabled: false }],
    Question10: [{ value: null, disabled: false }],
    Question11: [{ value: null, disabled: false }],
    Questions: [{ value: [], disabled: false }],
    Col1: [{ value: null, disabled: false }],
    Col2: [{ value: null, disabled: false }],
    Col3: [{ value: null, disabled: false }],
    Col4: [{ value: null, disabled: false }],
    Col5: [{ value: null, disabled: false }],
    Col6: [{ value: null, disabled: false }],
    Col7: [{ value: null, disabled: false }],
    Col8: [{ value: null, disabled: false }],
    Col9: [{ value: null, disabled: false }],
    Col10: [{ value: null, disabled: false }],
    ICCode: [{ value: null, disabled: false }],
    IC15Check: [{ value: null, disabled: false }],
    ICCodeCheck: [{ value: null, disabled: false }],

  });
  //#endregion

  // 載入訪視表單
  initForm(data: any): FormGroup {
    return this.fb.group({
      // 表頭標題
      RecordTitle: [data.title ?? ''],

      // 就醫日期
      DateOfVisit: [data.DateOfVisit ?? ''],

      // ✅ 基本資料
      basicInfo: this.fb.group({
        KidsName: [data.basicInfo?.KidsName ?? ''],
        ChildIdno: [data.basicInfo?.ChildIdno ?? ''],
        gender: [data.basicInfo?.gender ?? ''],
        phone: [data.basicInfo?.phone ?? ''],
        address: [data.basicInfo?.address ?? ''],
        dueDate: [''], // 預產期目前無資料來源
        birthInfo: this.fb.group({
          date: [data.basicInfo?.birthInfo?.date ?? ''],
          age: [data.basicInfo?.birthInfo?.age ?? '']
        }),
        correctedAge: this.fb.group({
          years: [data.basicInfo?.correctedAge?.years ?? null],
          months: [data.basicInfo?.correctedAge?.months ?? null]
        }),
        growthMetrics: this.fb.group({
          height: this.fb.group({
            value: [data.basicInfo?.growthMetrics?.height?.value ?? ''],
            percentile: [data.basicInfo?.growthMetrics?.height?.percentile ?? '']
          }),
          weight: this.fb.group({
            value: [data.basicInfo?.growthMetrics?.weight?.value ?? ''],
            percentile: [data.basicInfo?.growthMetrics?.weight?.percentile ?? '']
          }),
          headCircumference: this.fb.group({
            value: [data.basicInfo?.growthMetrics?.headCircumference?.value ?? ''],
            percentile: [data.basicInfo?.growthMetrics?.headCircumference?.percentile ?? '']
          })
        })
      }),

      // ✅ 健康評估及建議措施
      healthAssessment: this.fb.group({
        remarks: [data.healthAssessment?.remarks ?? ''],
        normal: [data.healthAssessment?.normal ?? false],
        attentionNeeded: [data.healthAssessment?.attentionNeeded ?? false],
        growth: this.fb.group({
          check: [data.healthAssessment?.growth?.check ?? false],
          follow: [data.healthAssessment?.growth?.follow ?? false],
          refer: [data.healthAssessment?.growth?.refer ?? false]
        }),
        body: this.fb.group({
          check: [data.healthAssessment?.body?.check ?? false],
          follow: [data.healthAssessment?.body?.follow ?? false],
          refer: [data.healthAssessment?.body?.refer ?? false]
        }),
        development: this.fb.group({
          check: [data.healthAssessment?.development?.check ?? false],
          follow: [data.healthAssessment?.development?.follow ?? false],
          refer: [data.healthAssessment?.development?.refer ?? false]
        })
      }),

      // ✅ 需注意或異常項目
      abnormalFindings: this.fb.group({
        growthIssues: this.fb.group({
          height: [data.abnormalFindings?.growthIssues?.height ?? false],
          weight: [data.abnormalFindings?.growthIssues?.weight ?? false],
          head: [data.abnormalFindings?.growthIssues?.head ?? false]
        }),
        bodyCheck: this.fb.group({
          general: this.fb.group({
            checked: [data.abnormalFindings?.bodyCheck?.general?.checked ?? false],
            text: [data.abnormalFindings?.bodyCheck?.general?.text ?? '']
          }),
          eye: [data.abnormalFindings?.bodyCheck?.eye ?? false],
          hearing: [data.abnormalFindings?.bodyCheck?.hearing ?? false],
          mouth: [data.abnormalFindings?.bodyCheck?.mouth ?? false]
        }),
        developmentItems: [data.abnormalFindings?.developmentItems ?? []]
      }),

      // ✅ 健保卡資料
      insurance: this.fb.group({
        icType: this.fb.group({
          ic15: [data.insurance?.icType?.ic15 ?? false],
          ic75: [data.insurance?.icType?.ic75 ?? false]
        }),
        orgCode: [data.insurance?.orgCode ?? '']
      }),

      // ✅ 其他欄位（如表單欄位）
      CaseID: [data.HealthID ?? ''],
      FormNo: [data.FormNo ?? ''],
      VisitDate: [data.VisitOfDate ?? '', Validators.required],
      VisitDistance: ['', Validators.required]
    });
  }

  get_code_id(code_id: string) {
    const data_import = {
      CODE_ID: code_id,
    };

    return new Promise((resolve) => {
      this.commonApiService.get_code_id(data_import).subscribe(
        (response: any) => {
          const list = response.map((option: any) => {
            return {
              'name': option.codeDtlDesc,
              'value': option.codeNo,
              'sub': option.codeValue
            }
          });
          if (code_id === 'VISIT_DISTANCE') {
            this.VISIT_DISTANCE_LIST = list;
          }
          resolve('');
        },
        (error) => {
          resolve('');
          console.error('查詢失敗:', error);
        }
      );
    });
  }

  // 取得訪視單名稱
  getRecordTitle(formNo: string): string {

    if (formNo === '1') {
      return '第一次『0至2個月』兒童預防保健檢查紀錄表';
    } else if (formNo === '2') {
      return '第二次『2至4個月』兒童預防保健檢查紀錄表';
    } else if (formNo === '3') {
      return '第三次『4至6個月』兒童預防保健檢查紀錄表';
    } else if (formNo === '4') {
      return '第四次『6至1.5歲』兒童預防保健檢查紀錄表';
    } else if (formNo === '5') {
      return '第五次『1.5至2歲』兒童預防保健檢查紀錄表';
    } else if (formNo === '6') {
      return '第六次『2至3歲』兒童預防保健檢查紀錄表';
    } else {
      return '兒童預防保健檢查紀錄表';
    }

    // const birth = dayjs(birthDay);
    // const diffMonth = birth.isValid() ? dayjs().diff(birth, 'month', true) : 0;

    // if (diffMonth >= 0 && diffMonth < 2) {
    //   return '第一次『0至2個月』兒童預防保健檢查紀錄表';
    // } else if (diffMonth >= 2 && diffMonth < 4) {
    //   return '第二次『2至4個月』兒童預防保健檢查紀錄表';
    // } else if (diffMonth >= 4 && diffMonth < 6) {
    //   return '第三次『4至6個月』兒童預防保健檢查紀錄表';
    // } else if (diffMonth >= 6 && diffMonth < 18) {
    //   return '第四次『6至1.5歲』兒童預防保健檢查紀錄表';
    // } else if (diffMonth >= 18 && diffMonth < 24) {
    //   return '第五次『1.5至2歲』兒童預防保健檢查紀錄表';
    // } else if (diffMonth >= 24 && diffMonth < 36) {
    //   return '第六次『2至3歲』兒童預防保健檢查紀錄表';
    // } else {
    //   return '兒童預防保健檢查紀錄表';
    // }
  }
  //#endregion

  //#region 按鈕功能
  onSave(): void {
    if (!this.requiredCheck()) return;

    const rawForm = this.Form.getRawValue();
    const CaseInfo = this.childCaseService.getChildCaseInfo()

    const formData = {
      CaseID: CaseInfo.CaseID,
      VisitID: this.healthData.VisitID,
      VisitTitle: rawForm.VisitTitle,
      ChildIdno: rawForm.ChildIdno,
      KidsName: rawForm.KidsName,
      BirthDay: rawForm.BirthDay,
      VisitDate: rawForm.VisitDate,
      VisitDistance: rawForm.VisitDistance,
      note: rawForm.note,

      templateId: this.healthData.templateId,
      title: this.healthData.title,
      questions: this.healthData.questions.map((q: any, i: string) => ({
        ...q,
        answer: rawForm.questionAnswers['question_' + i] ?? ''
      })),
      remarkInfo: {
        title: this.healthData.remarkInfo?.title ?? '請填寫勾選不適用題項的原因',
        answer: rawForm.questionAnswers.remarks ?? ''
      },
      check_items: this.healthData.check_items.map((q: any) => ({
        key: q.key,
        label: q.label,
        checked: rawForm.view_object?.[q.key]?.checked ?? false,
        remarks: rawForm.view_object?.[q.key]?.remarks ?? ''
      }))
    };

    this.childCaseService.updateVisitForm([formData]).subscribe({
      next: () => {
        this.sweetAlertService.showSuccess('訪視表儲存成功');
        // this.dialogRef.close(); // ✅ 儲存成功後關閉 dialog
        this.dialogRef.close('refresh');
      },
      error: () => this.sweetAlertService.showError('訪視表儲存失敗')
    });
  }

  onClose(): void {
    this.dialogRef.close();
  }

  // 檢查必填欄位
  requiredCheck(): boolean {
    this.Form.markAllAsTouched();

    // ✅ 基本欄位驗證
    if (this.Form.invalid) {
      this.sweetAlertService.showWarning('請填寫所有必填欄位');
      return false;
    }

    // ✅ 條件一：選 na 時要填 remarks
    const questionGroup = this.Form.get('questionAnswers') as FormGroup;
    const questionValues = questionGroup?.value ?? {};
    const hasNA = Object.entries(questionValues).some(([key, value]) =>
      key.startsWith('question_') && value === 'na'
    );
    const remarks = questionValues['remarks']?.trim();

    if (hasNA && !remarks) {
      this.sweetAlertService.showWarning('請填寫「不適用」的說明');
      return false;
    }

    // ✅ 條件二：check_items 勾選時要填備註
    const checkGroup = this.Form.get('view_object') as FormGroup;
    const checkValues = checkGroup?.value ?? {};

    const missingRemarks = Object.entries(checkValues).some(([key, val]: any) => {
      return val.checked === true && (!val.remarks || val.remarks.trim() === '');
    });

    if (missingRemarks) {
      this.sweetAlertService.showWarning('請填寫勾選項目的備註說明');
      return false;
    }

    return true;
  }

  getAgeString(value: string) {
    const age = this.commonService.getAgeString(value)
    return age;
  }

  printBlankForm() {
    // 1. 清空所有填寫欄位（只保留題目與表頭）
    this.Form.reset(); // 這樣所有欄位都會清空

    // 2. 呼叫瀏覽器列印
    setTimeout(() => {
      window.print();
    }, 0);
  }
  //#endregion

  //#region 分頁按鈕
  switch_to_tab2() {
    this.tabs = '2';
    this.navigateToHospAccount();
  }

  navigateToHospAccount() {
    // 使用絕對路徑或確保有正確的導航路徑
    this.router.navigate(['/child-case-inquiry'], {
      relativeTo: this.route,
      // 可以嘗試添加額外的導航選項
      skipLocationChange: false
    });
  }
  //#endregion


}
