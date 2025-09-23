import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
// import { CityArea } from '../../../models/city-area.model';
import { HospitalOrgan } from '../../../models/hospital-organ.model';
import { Account } from '../../pages/useraccount/useraccount.component';
import { CommonService } from '../../providers/services/common.service';
import { CaseManagerBinding } from '../../../models/case-manager-binding.model';


@Injectable({
  providedIn: 'root',
})
export class CommonApiService {
  constructor(
    private http: HttpClient,
    private commonService: CommonService,
  ) { }

  // 獲取家長居住城市清單
  getCityArea(): Observable<any> {
    return this.http.post(`/admin/api/cityarea`, {}); // 傳空物件即可
  }

  get_account_list(data_import: any): Observable<any[]> {
    return this.http.post<Account[]>(`/admin/api/account/search`, data_import);
  }

  get_account_list_by(data_import: any): Observable<any[]> {
    return this.http.post<Account[]>(`/admin/api/account/searchby`, data_import);
  }

  get_account_mgmt_Search(data_import: any): Observable<any[]> {
    return this.http.post<Account[]>(`/admin/api/account/accountMgmtSearch`, data_import);
  }

  get_account_mgmt_Organ_list(data_import: any): Observable<any[]> {
    return this.http.post<Account[]>(`/admin/api/account/accountMgmtOrganList`, data_import);
  }

  get_account_mgmt_Doctor_list(data_import: any): Observable<any[]> {
    return this.http.post<Account[]>(`/admin/api/account/accountMgmtDoctorList`, data_import);
  }

  // 綁定管理平台(醫療院所登入)取得Binding資料
  get_binding_mgmt_Search_Hospital(data_import: any): Observable<any[]> {
    return this.http.post<Account[]>(`/admin/api/CaseManagerBinding/bindingMgmtSearchForHospital`, data_import);
  }

  // 綁定管理平台(醫師登入)取得Binding資料
  get_binding_mgmt_Search_Doctor(data_import: any): Observable<any[]> {
    return this.http.post<CaseManagerBinding[]>(`/admin/api/CaseManagerBinding/bindingMgmtSearchForDoctor`, data_import);
  }

  // 綁定管理平台(個管員登入)取得Binding資料
  get_binding_mgmt_Search_CaseManager(data_import: any): Observable<any[]> {
    return this.http.post<CaseManagerBinding[]>(`/admin/api/CaseManagerBinding/bindingMgmtSearchForCaseManager`, data_import);
  }

  get_hosp_list(data_import: any): Observable<any[]> {
    return this.http.post<HospitalOrgan[]>(`/admin/api/hospitalorgan/host_list`, data_import);
  }

  get_organ_list_by(data_import: any): Observable<any[]> {
    return this.http.post<HospitalOrgan[]>(`/admin/api/hospitalorgan/search_by`, data_import);
  }

  get_organcode_by_organname(data_import: any): Observable<any[]> {
    return this.http.post<HospitalOrgan[]>(`/admin/api/hospitalorgan/get_organcode_by_organname`, data_import);
  }

  get_organname_by_organcode(data_import: any): Observable<any[]> {
    return this.http.post<HospitalOrgan[]>(`/admin/api/hospitalorgan/get_organname_by_organcode`, data_import);
  }

  get_hosp_doc(data_import: any): Observable<any[]> {
    return this.http.post<any[]>(`/admin/api/hospitalorgan/host_doc`, { hosp_code: data_import.hosp_code });
  }

  get_code_id(data_import: any): Observable<any[]> {
    return this.http.post<any[]>(`/admin/api/code-dtl/code_id`, {
      codeId: data_import.CODE_ID,
    });
  }

  get_code_id_vaule(data_import: any): Observable<any[]> {
    return this.http.post<any[]>(`/admin/api/code-dtl/code_id_vaule`, {
      codeId: data_import.CODE_ID,
    });
  }

  getQueryCase(caseNumber: string = '', caseVerificationCode: string = ''): Observable<any> {
    if (!caseNumber) {
      throw new Error('案件編號為必填項');
    }

    return this.http.post(`/admin/api/querycase`, {
      caseNumber,
      caseVerificationCode
    });
  }

  // 新增 saveAccount 方法
  addAccount(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/account/addAccount`, data_import);
  }

  // 新增 updateAccount方法
  updateAccount(data_import: any): Observable<string> {
    return this.http.post<string>(`/admin/api/account/updateAccount`, data_import);
  }

  // 變更 Account 狀態
  changeStatus(data_import: any): Observable<any> {
    return this.http.post(`/admin/api/account/changeStatus`, data_import);
  }

  // 變更 Binding 狀態
  changeBindingStatus(data_import: any): Observable<any> {
    return this.http.post(`/admin/api/CaseManagerBinding/changeBindingStatus`, data_import);
  }

  // 變更 applyjoincontact 狀態
  changeCaseStatus(data_import: any): Observable<any> {
    return this.http.post(`/admin/api/applyjoincontact/updateApplyJoinContactStatus`, data_import);
  }

  // 新增 Binding 方法
  creatBinding(data_import: any): Observable<any> {
    return this.http.post(`/admin/api/CaseManagerBinding/createBinding`, data_import);
  }

  // 查詢個管員資料
  getCaseManagerData(Account: string): Observable<any> {
    return this.http.post<any>(`/admin/api/CaseManagerBinding/findCaseManager`, { Account });
  }

  getDoctorData(account: string): Observable<any[]> {
    return this.http.post<any[]>(`/admin/api/hospitalorgan/getDoctorByAccount`, {
      account,
    });
  }

  // 新增醫師資料
  addDoctorData(data_import: any): Observable<any> {
    return this.http.post<any>(`/admin/api/account/addDoctorData`, data_import);
  }

  //#region 教育訓練
  get_credit(data_import: any): Observable<any> {
    return this.http.post<any>(`/admin/api/credit/get_credit`, data_import);
  }
  get_courses(data_import: any): Observable<any> {
    return this.http.post<any>(`/admin/api/credit/get_courses`, data_import);
  }

  ssoUrl = '';
  /**
   * 產生 SSO URL
   * @param params 物件包含 firstName, lastName, username, email, courseId
   * @returns Observable<any>
   */
  generateSsoUrl(params: {
    firstName: string;
    lastName: string;
    username: string;
    email: string;
  }): Observable<any> {
    const formData = new FormData();
    formData.append('firstName', params.firstName);
    formData.append('lastName', params.lastName);
    formData.append('username', params.username);
    formData.append('email', params.email);

    const key = '7Te8E5iXja2BtDsnCSAbe3CF';
    const url = `https://docforkids.elearning.mohw.gov.tw/api/sso/generate-url?key=${key}`;

    return this.http.post<any>(url, formData);
  }
  //#endregion

  //#region 影片
  videos_list(data_import: any): Observable<any> {
    return this.http.post<any>(`/admin/api/videos/videos_list`, data_import);
  }

  video_upload(data_import: any): Observable<any> {
    // const httpOptions: any = {};
    // const headers: any = { 'Content-Type': 'application/json; charset=utf-8' };
    // httpOptions.headers = new HttpHeaders(headers);

    const formData = new FormData();

    formData.append('file', data_import.file);

    Object.keys(data_import).forEach(key => {
      if (key !== 'file') {
        formData.append(key, data_import[key]);
      }
    });

    return this.http.post<any>(`/admin/api/videos/video_upload`, formData);
  }
  //#endregion

  //#region 全國幼兒清冊
  get_BirthNotification(data_import: any): Observable<any> {
    return this.http.post<any>(`/admin/api/BirthNotification/get_BirthNotification`, data_import);
  }

  get_BirthNotification_Assign(data_import: any): Observable<any> {
    return this.http.post<any>(`/admin/api/BirthNotification/get_BirthNotification_Assign`, data_import);
  }
  //#endregion

  //#region 報表
  async get_report(data_import: any): Promise<any> {
    return this.http
      .post('/admin/api/report/' + 'get_report', data_import, {
        observe: 'response',
        responseType: 'blob',
      })
      .toPromise()
      .then((res: any) => {
        const blob = new Blob([res.body!], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });

        const contentDisposition = res.headers.get('Content-Disposition');
        const match = contentDisposition?.match(/filename="(.+)"/);
        const filename = match?.[1] ? decodeURIComponent(match[1]) : 'report.xlsx';

        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = filename;
        link.click();
      });
  }
  //#endregion

  //#region 檔案上傳功能
  uploadReferralFile(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`/admin/api/fileupload/referralcard/upload`, formData);
  }

  deleteReferralFile(fileName: string): Observable<any> {
    return this.http.post('/admin/api/fileupload/referralcard/delete', { fileName });
  }
  //#endregion

  //#region 線上簽名
  uploadSignature(signatureBase64: string): Observable<any> {
    return this.http.post('/admin/api/fileupload/signature/upload', { signature: signatureBase64 });
  }
  deleteSignature(fileName: string): Observable<any> {
    return this.http.post('/admin/api/fileupload/signature/delete', { fileName });
  }
  //#endregion

  private handleHttpError(error: any): Observable<never> {
    if (error.status === 401) {
      this.commonService.timeout_alert();
    }
    return throwError(() => error);
  }

}
