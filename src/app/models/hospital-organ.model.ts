export interface HospitalOrgan {
  OrganSno: string | null; // 	流水序
  OrganCode: string | null; // 	醫事機構代碼 
  OrganCode2: string | null; // 	行政機關代碼
  OrganName: string | null; // 	醫事機構名稱 
  OrganShortName: string | null; // 	醫事機構簡稱
  OrganLevel: string | null; // 	醫事機構層級
  OrganRole: string | null; // 	機構系統身分角色
  OrganTel : string | null; // 	電話 
  OrganCityCode: string | null; // 	機構所在縣市
  OrganAreaCode: string | null; // 	機構所在鄉鎮區
  ZipCode: string | null; // 	郵遞區號 
  OrganAddress: string | null; //  	機構地址
  ContactName: string | null; //  	聯絡人姓名 
  ContactJobTitle: string | null; //  	聯絡人職稱 
  OrganContactTel: string | null; //  	院所聯絡電話 
  OrganContactEmail: string | null; //  	院所電子郵件
  OrganContactOther: string | null; //  	聯絡方式其他說明 
  OrganStatus: boolean | null; //  	院所機構狀態 
  ContactDoctorMail: string | null; //  	醫師電子郵件 
  ParentID: string | null; //  	父項 ID 
  IsMedicalInstitutionTel: string | null; //  	主要聯絡方式電話 
  IsMedicalInstitutionMail: string | null; // 	主要聯絡方式院所電子郵件
  ContactDoctorName: string | null; //  	主要聯絡方式醫師姓名 
  IsOther: string | null; //  	是其他得 
  IsDoctorMail: string | null; //  	是 Mail 
  PreProcess: string | null; //  	預保 
  PreCancel: string | null; //  	預注 
  OwnerPID: string | null; // 	負責人身分證字號
  OwnerPName: string | null; //  	負責人姓名 
  OwnerPJobTitle: string | null; //  	負責人職稱 
  OwnerPMail: string | null; // 	負責人信箱
  OwnerCertificateCode: string | null; // 	負責人證書字號(字)(代碼)
  OwnerCertificateID: string | null; // 	負責人證書字號(字)
  OwnerCertificateNo: string | null; // 	負責人證書字號(號)
  OpenApprID: string | null; // 	開業核准文號(字)
  OpenApprNo: string | null; // 	開業核准文號(號)
  OpenApprDT: string | null; // 	開業核准日期
  OpenLicID: string | null; // 	開業執照字號(字)
  OpenLicNo: string | null; // 	開業執照字號(號)
  OpenLicDT: string | null; // 	開業執照日期
  MulaseFlag: string | null; // 	行政處份註記
  QualStartDate: string | null; // 	醫院評鑑合格效期(效期起日)
  QualEndDate: string | null; // 	醫院評鑑合格效期(效期迄日)
  CreateDT: string | null; // 	資料建立日期時間
  ModifyDT: string | null; // 	最後異動日期時間
  ModifyUser: string | null; // 	最後異動人員

}
