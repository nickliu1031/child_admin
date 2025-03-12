import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { UseracCountComponent } from './pages/useraccount/useraccount.component';
import { UseraccountcontentComponent } from './pages/useraccountcontent/useraccountcontent.component';
import { HospOrganContentComponent } from './pages/hospOrganContent/hospOrganContent.component';
import { HospitalOrganComponent } from './pages/hospital-organ/hospital-organ.component';
import { HospitalOrganContentComponent } from './pages/hospital-organ-content/hospital-organ-content.component';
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
import { GuardService } from './guard/guard.service';
import { ParentsDownloadComponent } from './pages/parents-download/parents-download.component';
import { AccountAdminComponent } from './pages/account-Admin/account-Admin.component';

import { HospAccountCheckComponent } from './pages/hospaccountCheck/hospaccountCheck.component';
import { HospAccountsComponent } from './pages/hospaccounts/hospaccounts.component';
import { HospAccountsContentComponent } from './pages/hospaccountsContent/hospaccountsContent.component';
import { ChildCaseInquiryComponent } from './pages/child-case-inquiry/child-case-inquiry.component';


const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'useraccount', component: UseracCountComponent, canActivate:[GuardService]},
  { path: 'useraccountcontent/:id', component: UseraccountcontentComponent, canActivate:[GuardService]},
  { path: 'adduseraccountcontent', component: UseraccountcontentComponent, canActivate:[GuardService]},
  { path: 'hospitalorgan', component: HospitalOrganComponent, canActivate:[GuardService]},
  { path: 'addhospitalorgan', component: HospitalOrganContentComponent, canActivate:[GuardService]},
  { path: 'dashboard', component: DashboardComponent, canActivate:[GuardService]},
  { path: 'parentsapply', component: ParentsApplyComponent, canActivate:[GuardService]},
  { path: 'parentsapplyHB', component: ParentsApplyHBComponent, canActivate:[GuardService]},
  { path: 'parentsapplyAdmin', component: ParentsApplyAdminComponent, canActivate:[GuardService]},
  { path: 'parentsapplycontent/:ContacCaseNO', component: ParentsApplycontentComponent, canActivate:[GuardService]},
  { path: 'parentsApplyContentHB/:ContacCaseNO', component: ParentsApplycontentHBComponent, canActivate:[GuardService]},
  { path: 'parentsApplyContentAdmin/:ContacCaseNO', component: ParentsApplycontentAdminComponent, canActivate:[GuardService]},
  { path: 'kidCaseBase', component: KidCaseBaseComponent, canActivate:[GuardService]},
  { path: 'kidCaseBaseContent/:id', component: KidCaseBaseContentComponent, canActivate:[GuardService]},
  { path: 'addkidCaseBaseContent', component: KidCaseBaseContentComponent, canActivate:[GuardService]},
  { path: 'accountAdmin', component: AccountAdminComponent, canActivate:[GuardService]},
  { path: 'role', component: RoleComponent, canActivate:[GuardService]},
  { path: 'navbar', component: NavbarComponent, canActivate:[GuardService]},
  { path: 'navbarContent/:id', component: NavbarContentComponent, canActivate:[GuardService]},
  { path: 'addnavbarContent', component: NavbarContentComponent, canActivate:[GuardService]},
  { path: 'news', component: NewsComponent },
  { path: 'newsContent/:id', component: NewsContentComponent },
  { path: 'addnewsContent', component: NewsContentComponent },
  { path: 'program', component: ProgramComponent, canActivate:[GuardService]},
  { path: 'programContent/:id', component: ProgramContentComponent, canActivate:[GuardService]},
  { path: 'addprogramContent', component: ProgramContentComponent, canActivate:[GuardService]},
  { path: 'pgroup', component: PgroupComponent, canActivate:[GuardService]},
  { path: 'pgroupContent/:id', component: PgroupContentComponent, canActivate:[GuardService]},
  { path: 'addpgroupContent', component: PgroupContentComponent, canActivate:[GuardService]},
  { path: 'roleContent/:id', component: RoleContentComponent, canActivate:[GuardService]},
  { path: 'addroleContent', component: RoleContentComponent, canActivate:[GuardService]},
  { path: 'cityContact', component: CityContactComponent, canActivate:[GuardService]},
  { path: 'parentsdownload', component: ParentsDownloadComponent, canActivate:[GuardService]},
  { path: 'child-case-inquiry', component: ChildCaseInquiryComponent },
  { 
    path: 'hosporgancontent', 
    component: HospOrganContentComponent,
    children: [
      { path: '', component: HospAccountsComponent },  // 預設顯示人員列表
      { path: 'check', component: HospAccountCheckComponent },  // 檢查醫師帳號
      { path: 'add', component: HospAccountsContentComponent } // 顯示新增帳戶表單
    ], canActivate:[GuardService]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

