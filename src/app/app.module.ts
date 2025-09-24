import { NgModule } from '@angular/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DatePipe } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { NgxPrintModule } from 'ngx-print';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';


import { MaskIdPipe } from './providers/validators/mask-id.pipe';
import { ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HttpClientModule } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';

import { IonicStorageModule } from '@ionic/storage-angular';

import { HeaderPageComponent } from './pages/header-page/header-page.component';
import { SidebarPageComponent } from './pages/sidebar-page/sidebar-page.component';
import { FooterPageComponent } from './pages/footer-page/footer-page.component';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { DashboardBureauComponent } from './pages/dashboard-Bureau/dashboard-Bureau.component';

import { UseracCountComponent } from './pages/useraccount/useraccount.component';
import { UseraccountcontentComponent } from './pages/useraccountcontent/useraccountcontent.component';

import { HospitalOrganComponent } from './pages/hospital-organ/hospital-organ.component';

import { KidCaseBaseComponent } from './pages/kidCaseBase/kidCaseBase.component';
import { KidCaseBaseContentComponent } from './pages/kidCaseBaseContent/kidCaseBaseContent.component';
import { ParentsApplyComponent } from './pages/parents-apply/parents-apply.component';
import { ParentsApplycontentComponent } from './pages/parents-applycontent/parents-applycontent.component';
import { RoleComponent } from './pages/role/role.component';
import { NavbarComponent } from './pages/navbar/navbar.component';
import { NavbarContentComponent } from './pages/navbarContent/navbarContent.component';
import { NewsComponent } from './pages/news/news.component';
import { NewsContentComponent } from './pages/newsContent/newsContent.component';
import { PgroupComponent } from './pages/pgroup/pgroup.component';
import { ProgramComponent } from './pages/program/program.component';
import { CityContactComponent } from './pages/cityContact/cityContact.component';
import { ProgramContentComponent } from './pages/programContent/programContent.component';
import { PgroupContentComponent } from './pages/pgroupContent/pgroupContent.component';
import { RoleContentComponent } from './pages/roleContent/roleContent.component';
import { ParentsApplyHBComponent } from './pages/parents-apply-HB/parents-apply-HB.component';
import { ParentsApplyAdminComponent } from './pages/parents-apply-Admin/parents-apply-Admin.component';
import { ParentsApplycontentHBComponent } from './pages/parents-applycontent-HB/parents-applycontent-HB.component';
import { ParentsApplycontentAdminComponent } from './pages/parents-applycontent-Admin/parents-applycontent-Admin.component';
import { ThLoaderComponent } from './components/th-loader/th-loader.component';
import { changePassWordComponent } from './components/change_pass_word/change_pass_wordcomponent';
import { editUserInfoComponent } from './components/edit_user_info/edit_user_info.component';
import { BindingModifyComponent } from './components/binding_modify/binding_modify.component';
import { SignaturePadDialogComponent } from './components/signature_pad/signature-pad-dialog.component';
import { ParentsDownloadComponent } from './pages/parents-download/parents-download.component';
import { AnnouncementManagementComponent } from './pages/announcement-management/announcement-management.component';
import { OldCaseManagementComponent } from './pages/old_case_management/old_case_management.component';
import { DoctorJobsComponent } from './components/doctorjobs/doctorjobs.component'
import { CaseCloseedComponent } from './components/case-closeed/case-closeed.component'
import { AlarmCaseComponent } from './components/alarmCase/alarmCase.component'
import { AssignPageComponent } from './components/assignPage/assignPage.component'

import { ChildCaseManagementComponent } from './pages/childCaseManagement/childCaseManagement.component';
import { ChildCaseContentComponent } from './pages/childCaseContent/childCaseContent.component';
import { ChildCaseModifyComponent } from './pages/childCaseContent/childCaseModify/childCaseModify.component';
import { PreventiveCareComponent } from './pages/childCaseContent/preventiveCare/preventiveCare.component';
import { HomeVisitRecordComponent } from './pages/childCaseContent/homeVisitRecord/homeVisitRecord.component';
import { CaseReportComponent } from './pages/childCaseContent/caseReport/caseReport.component';
import { CaseMgmtRecordComponent } from './pages/childCaseContent/caseMgmtRecord/caseMgmtRecord.component'
import { CaseOverviewComponent } from './pages/childCaseContent/caseOverview/caseOverview.component'
import { LBWInfantMgmtComponent } from './pages/LBWInfantMgmt/LBWInfantMgmt.component';
import { HRPregnancyMgmtComponent } from './pages/HRPregnancyMgmt/HRPregnancyMgmt.component';
import { SSafetyNetMgmtComponent } from './pages/SSafetyNetMgmt/SSafetyNetMgmt.component';
import { LDesignatedMgmtComponent } from './pages/LDesignatedMgmt/LDesignatedMgmt.component'


// import { GuardService } from './guard/guard.service';
import { AuthGuard } from './pages/auth/auth.guard';
import { AppInitializationService } from './providers/services/app-initialization';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, NativeDateAdapter } from '@angular/material/core';
import { Injectable } from '@angular/core'; // 新增這行導入 Injectable
import { RouteReuseStrategy } from '@angular/router';
import { RouterStrategy } from './routecache';

import { AccountManagementComponent } from './pages/accountManagement/accountManagement.component';
import { AccountContentComponent } from './pages/accountContent/accountContent.component';
import { AccountAddedComponent } from './pages/accountAdded/accountAdded.component';

import { OrganManagementComponent } from './pages/organManagement/organManagement.component';
import { OrganContentComponent } from './pages/organContent/organContent.component';
import { OrganModifyComponent } from './pages/organModify/organModify.component'
import { OrganAccountListComponent } from './pages/organAccountList/organAccountList.component';
import { OrganAccountCheckComponent } from './pages/organAccountCheck/organAccountCheck.component';
import { OrganAccountAddedComponent } from './pages/organAccountAdded/organAccountAdded.component';
import { BindingManagementComponent } from './pages/bindingManagement/bindingManagement.component';
import { ChildCaseInquiryComponent } from './pages/child-case-inquiry/child-case-inquiry.component';
import { ChildHealthRecordComponent } from './pages/child-health-record/child-health-record.component';
import { CaseViewListComponent } from './pages/case-view-list/case-view-list.component';
import { CaseReferralComponent } from './pages/case-referral/case-referral.component';
import { ProphylaxisRecordComponent } from './pages/prophylaxis-record/prophylaxis-record.component';
import { MAT_DIALOG_DEFAULT_OPTIONS } from '@angular/material/dialog';
import { CaseQueryComponent } from './pages/case-query/case-query.component';
import { CaseBaseComponent } from './pages/case-base/case-base.component';
import { CaseMgmtComponent } from './pages/case-mgmt/case-mgmt.component'

import { CreditSearchComponent } from './pages/credit_search/credit_search.component';
import { CreditSearchViewComponent } from './pages/credit_search/credit_search_view/credit_search_view.component';

import { VideosComponent } from './pages/videos/videos.component';
import { VideosEditComponent } from './pages/videos/videos_edit/videos_edit.component';

import { BirthNotificationComponent } from './pages/BirthNotification/BirthNotification.component';

import { ReportComponent } from './pages/report/report.component';

// 自定義日期轉接器
@Injectable() // 在這裡加上裝飾器
export class CustomDateAdapter extends NativeDateAdapter {
  override format(date: Date, displayFormat: Object): string {
    if (date) {
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${year}/${month}/${day}`;
    }
    return '';
  }
}

// 自定義日期格式
export const CUSTOM_DATE_FORMATS = {
  parse: {
    dateInput: { month: 'numeric', year: 'numeric', day: 'numeric' },
  },
  display: {
    dateInput: 'input',
    monthYearLabel: { year: 'numeric', month: 'short' },
    dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' },
    monthYearA11yLabel: { year: 'numeric', month: 'long' },
  }
};

@NgModule({
  declarations: [
    AppComponent,
    HeaderPageComponent,
    SidebarPageComponent,
    FooterPageComponent,
    LoginComponent,
    DashboardComponent,
    DashboardBureauComponent,
    ParentsApplyComponent,
    ParentsApplycontentComponent,
    UseracCountComponent,
    UseraccountcontentComponent,

    HospitalOrganComponent,

    KidCaseBaseComponent,
    KidCaseBaseContentComponent,
    RoleComponent,
    NavbarComponent,
    NavbarContentComponent,
    NewsComponent,
    NewsContentComponent,
    PgroupComponent,
    ProgramComponent,
    CityContactComponent,
    ProgramContentComponent,
    PgroupContentComponent,
    RoleContentComponent,
    ParentsApplyHBComponent,
    ParentsApplyAdminComponent,
    ParentsApplycontentHBComponent,
    ParentsApplycontentAdminComponent,
    ThLoaderComponent,
    changePassWordComponent,
    editUserInfoComponent,
    BindingModifyComponent,
    SignaturePadDialogComponent,
    ParentsDownloadComponent,
    AccountManagementComponent,
    AccountContentComponent,
    AccountAddedComponent,
    DoctorJobsComponent,
    CaseCloseedComponent,
    AlarmCaseComponent,
    AssignPageComponent,

    OrganManagementComponent,
    OrganContentComponent,
    OrganModifyComponent,
    OrganAccountListComponent,
    OrganAccountCheckComponent,
    OrganAccountAddedComponent,
    BindingManagementComponent,
    ChildCaseInquiryComponent,
    ChildHealthRecordComponent,
    CaseViewListComponent,
    CaseReferralComponent,
    AnnouncementManagementComponent,
    OldCaseManagementComponent,
    ProphylaxisRecordComponent,
    CaseQueryComponent,
    CaseBaseComponent,
    CaseMgmtComponent,
    CreditSearchComponent,
    CreditSearchViewComponent,
    VideosComponent,
    VideosEditComponent,

    ChildCaseManagementComponent,
    ChildCaseContentComponent,
    ChildCaseModifyComponent,
    PreventiveCareComponent,
    HomeVisitRecordComponent,
    BirthNotificationComponent,
    CaseReportComponent,
    CaseMgmtRecordComponent,
    CaseOverviewComponent,
    MaskIdPipe,
    ReportComponent,
    LBWInfantMgmtComponent,
    HRPregnancyMgmtComponent,
    SSafetyNetMgmtComponent,
    LDesignatedMgmtComponent,
  ],
  imports: [
    IonicStorageModule.forRoot(),
    BrowserModule,
    CommonModule,
    AppRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    BrowserAnimationsModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    RouterModule.forRoot([]),
    MatTableModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatTooltipModule,
    MatPaginatorModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSidenavModule,
    MatListModule,
    MatCheckboxModule,
    MatRadioModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
    NgSelectModule,
    MatDialogModule,
    NgxPrintModule,
    MatSlideToggleModule
  ],
  providers: [
    // provideClientHydration(),
    DatePipe,
    AuthGuard,
    AppInitializationService,
    { provide: DateAdapter, useClass: CustomDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: CUSTOM_DATE_FORMATS },
    { provide: MAT_DATE_LOCALE, useValue: 'zh-TW' },
    {
      provide: MAT_DIALOG_DEFAULT_OPTIONS,
      useValue: {
        autoFocus: false,        // 防止自動設置焦點
        restoreFocus: true,      // 關閉後恢復焦點
        closeOnNavigation: true  // 導航時自動關閉
      }
    },
    { provide: RouteReuseStrategy, useClass: RouterStrategy }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }


