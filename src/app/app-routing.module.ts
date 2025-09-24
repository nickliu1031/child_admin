import { NgModule } from '@angular/core';
import { RouterModule, Routes, PreloadAllModules, RouteReuseStrategy } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { DashboardBureauComponent } from './pages/dashboard-Bureau/dashboard-Bureau.component';
import { UseracCountComponent } from './pages/useraccount/useraccount.component';
import { UseraccountcontentComponent } from './pages/useraccountcontent/useraccountcontent.component';

import { HospitalOrganComponent } from './pages/hospital-organ/hospital-organ.component';
import { ParentsApplyComponent } from './pages/parents-apply/parents-apply.component';
import { ParentsApplyHBComponent } from './pages/parents-apply-HB/parents-apply-HB.component';
import { ParentsApplyAdminComponent } from './pages/parents-apply-Admin/parents-apply-Admin.component';
import { ParentsApplycontentComponent } from './pages/parents-applycontent/parents-applycontent.component';
import { ParentsApplycontentHBComponent } from './pages/parents-applycontent-HB/parents-applycontent-HB.component';
import { ParentsApplycontentAdminComponent } from './pages/parents-applycontent-Admin/parents-applycontent-Admin.component';

import { KidCaseBaseComponent } from './pages/kidCaseBase/kidCaseBase.component';
import { KidCaseBaseContentComponent } from './pages/kidCaseBaseContent/kidCaseBaseContent.component';
import { NavbarComponent } from './pages/navbar/navbar.component';
import { NavbarContentComponent } from './pages/navbarContent/navbarContent.component';
import { NewsComponent } from './pages/news/news.component';
import { NewsContentComponent } from './pages/newsContent/newsContent.component';
import { PgroupComponent } from './pages/pgroup/pgroup.component';
import { ProgramComponent } from './pages/program/program.component';
import { RoleComponent } from './pages/role/role.component';
import { CityContactComponent } from './pages/cityContact/cityContact.component';
import { ProgramContentComponent } from './pages/programContent/programContent.component';
import { PgroupContentComponent } from './pages/pgroupContent/pgroupContent.component';
import { RoleContentComponent } from './pages/roleContent/roleContent.component';
// import { GuardService } from './guard/guard.service';
import { AuthGuard } from './pages/auth/auth.guard'
import { ParentsDownloadComponent } from './pages/parents-download/parents-download.component';

import { AccountManagementComponent } from './pages/accountManagement/accountManagement.component';
import { AccountContentComponent } from './pages/accountContent/accountContent.component';
import { AccountAddedComponent } from './pages/accountAdded/accountAdded.component';

import { OrganManagementComponent } from './pages/organManagement/organManagement.component';
import { OrganContentComponent } from './pages/organContent/organContent.component';
import { OrganModifyComponent } from './pages/organModify/organModify.component';
import { OrganAccountListComponent } from './pages/organAccountList/organAccountList.component';
import { OrganAccountCheckComponent } from './pages/organAccountCheck/organAccountCheck.component';
import { OrganAccountAddedComponent } from './pages/organAccountAdded/organAccountAdded.component';
import { BindingManagementComponent } from './pages/bindingManagement/bindingManagement.component';

import { ChildCaseInquiryComponent } from './pages/child-case-inquiry/child-case-inquiry.component';
import { CaseViewListComponent } from './pages/case-view-list/case-view-list.component';
import { CaseReferralComponent } from './pages/case-referral/case-referral.component';
import { AnnouncementManagementComponent } from './pages/announcement-management/announcement-management.component';
import { OldCaseManagementComponent } from './pages/old_case_management/old_case_management.component';
import { CaseBaseComponent } from './pages/case-base/case-base.component';
import { CaseQueryComponent } from './pages/case-query/case-query.component';
import { ProphylaxisRecordComponent } from './pages/prophylaxis-record/prophylaxis-record.component';
import { CreditSearchComponent } from './pages/credit_search/credit_search.component';
import { VideosComponent } from './pages/videos/videos.component';

import { ChildCaseManagementComponent } from './pages/childCaseManagement/childCaseManagement.component';
import { ChildCaseContentComponent } from './pages/childCaseContent/childCaseContent.component';
import { ChildCaseModifyComponent } from './pages/childCaseContent/childCaseModify/childCaseModify.component';
import { PreventiveCareComponent } from './pages/childCaseContent/preventiveCare/preventiveCare.component';
import { HomeVisitRecordComponent } from './pages/childCaseContent/homeVisitRecord/homeVisitRecord.component';
import { CaseOverviewComponent } from './pages/childCaseContent/caseOverview/caseOverview.component'
import { BirthNotificationComponent } from './pages/BirthNotification/BirthNotification.component';
import { CaseReportComponent } from './pages/childCaseContent/caseReport/caseReport.component';
import { CaseMgmtRecordComponent } from './pages/childCaseContent/caseMgmtRecord/caseMgmtRecord.component'
import { ChildHealthRecordComponent } from './pages/child-health-record/child-health-record.component'
import { LBWInfantMgmtComponent } from './pages/LBWInfantMgmt/LBWInfantMgmt.component';
import { HRPregnancyMgmtComponent } from  './pages/HRPregnancyMgmt/HRPregnancyMgmt.component';
import { SSafetyNetMgmtComponent } from  './pages/SSafetyNetMgmt/SSafetyNetMgmt.component';
import { LDesignatedMgmtComponent } from  './pages/LDesignatedMgmt/LDesignatedMgmt.component';

import { RouterStrategy } from './routecache';

import { ReportComponent } from './pages/report/report.component'

const routes: Routes = [
  { path: 'login', component: LoginComponent, data: { noReuse: true } },
  { path: 'useraccount', component: UseracCountComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'useraccountcontent/:id', component: UseraccountcontentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'adduseraccountcontent', component: UseraccountcontentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'hospitalorgan', component: HospitalOrganComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'dashboard-Bureau', component: DashboardBureauComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'parentsapply', component: ParentsApplyComponent, canActivate: [AuthGuard] },
  { path: 'parentsapplyHB', component: ParentsApplyHBComponent, canActivate: [AuthGuard] },
  { path: 'parentsapplyAdmin', component: ParentsApplyAdminComponent, canActivate: [AuthGuard] },
  { path: 'parentsapplycontent/:ContacCaseNO', component: ParentsApplycontentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'parentsApplyContentHB/:ContacCaseNO', component: ParentsApplycontentHBComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'parentsApplyContentAdmin/:ContacCaseNO', component: ParentsApplycontentAdminComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'childCaseManagement', component: ChildCaseManagementComponent, canActivate: [AuthGuard] },
  { path: 'kidCaseBase', component: KidCaseBaseComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'kidCaseBaseContent/:id', component: KidCaseBaseContentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'addkidCaseBaseContent', component: KidCaseBaseContentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'role', component: RoleComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'navbar', component: NavbarComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'navbarContent/:id', component: NavbarContentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'addnavbarContent', component: NavbarContentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'news', component: NewsComponent, data: { noReuse: true } },
  { path: 'newsContent/:id', component: NewsContentComponent, data: { noReuse: true } },
  { path: 'addnewsContent', component: NewsContentComponent, data: { noReuse: true } },
  { path: 'program', component: ProgramComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'programContent/:id', component: ProgramContentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'addprogramContent', component: ProgramContentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'pgroup', component: PgroupComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'pgroupContent/:id', component: PgroupContentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'addpgroupContent', component: PgroupContentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'roleContent/:id', component: RoleContentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'addroleContent', component: RoleContentComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'cityContact', component: CityContactComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'parentsdownload', component: ParentsDownloadComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'organManagement', component: OrganManagementComponent, canActivate: [AuthGuard] },
  { path: 'accountManagement', component: AccountManagementComponent, canActivate: [AuthGuard] },
  { path: 'bindingManagement', component: BindingManagementComponent, canActivate: [AuthGuard] },
  { path: 'child-case-inquiry', component: ChildCaseInquiryComponent },
  { path: 'case-view-list', component: CaseViewListComponent, data: { noReuse: true } },
  { path: 'case-referral', component: CaseReferralComponent, data: { noReuse: true } },
  { path: 'announcementManagement', component: AnnouncementManagementComponent },
  { path: 'oldCaseManagement', component: OldCaseManagementComponent },
  { path: 'creditsearch', component: CreditSearchComponent, canActivate: [AuthGuard] },
  { path: 'videos', component: VideosComponent, canActivate: [AuthGuard] },
  { path: 'birthnotification', component: BirthNotificationComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'childHealthRecord', component: ChildHealthRecordComponent, data: { noReuse: true } },
  // { path: 'organDoctorCheck', component: OrganAccountCheckComponent, canActivate: [AuthGuard] },
  // { path: 'organAccountAdded', component: OrganAccountAddedComponent, canActivate: [AuthGuard] },
  { path: 'case-base', component: CaseBaseComponent, canActivate: [AuthGuard] },
  { path: 'case-query', component: CaseQueryComponent, canActivate: [AuthGuard] },
  { path: 'prophylaxis-record', component: ProphylaxisRecordComponent, canActivate: [AuthGuard] },
  { path: 'report/:id', component: ReportComponent, canActivate: [AuthGuard] },
  { path: 'case-base', component: CaseBaseComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'case-query', component: CaseQueryComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'prophylaxis-record', component: ProphylaxisRecordComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'LBWInfantMgmt', component: LBWInfantMgmtComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'HRPregnancyMgmt', component: HRPregnancyMgmtComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'SSafetyNetMgmt', component: SSafetyNetMgmtComponent, canActivate: [AuthGuard], data: { noReuse: true } },
  { path: 'LDesignatedMgmt', component: LDesignatedMgmtComponent, canActivate: [AuthGuard], data: { noReuse: true } },

  {
    path: 'organContent',
    component: OrganContentComponent,
    children: [
      { path: '', redirectTo: 'organModify', pathMatch: 'full' }, // 添加默認重定向
      { path: 'organModify', component: OrganModifyComponent, data: { noReuse: true } },  // 醫療院所資料編輯/新增
      { path: 'organAccountList', component: OrganAccountListComponent, data: { noReuse: true } },  // 人員資料
      { path: 'organDoctorCheck', component: OrganAccountCheckComponent, data: { noReuse: true } },  // 檢查醫師帳號
      { path: 'organAccountAdded', component: OrganAccountAddedComponent, data: { noReuse: true } }, // 新增帳戶表單

    ],
    data: { noReuse: true },
    canActivate: [AuthGuard]
  },
  {
    path: 'childCaseContent',
    component: ChildCaseContentComponent,
    children: [
      { path: '', redirectTo: 'childCaseModify', pathMatch: 'full' }, // 添加默認重定向
      { path: 'childCaseModify', component: ChildCaseModifyComponent, data: { noReuse: true } },  // 幼兒基本資料
      { path: 'caseOverview', component: CaseOverviewComponent, data: { noReuse: true } },  // 個案總覽
      { path: 'preventiveCare', component: PreventiveCareComponent, data: { noReuse: true } },  // 預防保健紀錄
      { path: 'homeVisitRecord', component: HomeVisitRecordComponent, data: { noReuse: true } },  // 居家訪視紀錄單
      { path: 'caseReport', component: CaseReportComponent, data: { noReuse: true } }, // 個案通報轉介單
      { path: 'caseMgmtRecord', component: CaseMgmtRecordComponent, data: { noReuse: true } }, // 個案管理紀錄
    ],
    data: { noReuse: true },
    canActivate: [AuthGuard]
  },
  {
    path: 'accountContent',
    component: AccountContentComponent,
    children: [
      { path: '', redirectTo: 'accountAdded', pathMatch: 'full' }, // 添加默認重定向
      { path: 'accountAdded', component: AccountAddedComponent, data: { noReuse: true } },  // 新增使用者

    ],
    data: { noReuse: true },
    canActivate: [AuthGuard]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  // { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
  providers: [
    { provide: RouteReuseStrategy, useClass: RouterStrategy } //路由不銷毀，保留頁面資訊
  ]
})
export class AppRoutingModule { }

