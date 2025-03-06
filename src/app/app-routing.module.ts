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

import { HospAccountCheckComponent } from './pages/hospaccountCheck/hospaccountCheck.component';
import { HospAccountsComponent } from './pages/hospaccounts/hospaccounts.component';
import { HospAccountsContentComponent } from './pages/hospaccountsContent/hospaccountsContent.component';


const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'useraccount', component: UseracCountComponent },
  { path: 'useraccountcontent/:id', component: UseraccountcontentComponent },
  { path: 'adduseraccountcontent', component: UseraccountcontentComponent },
  // { path: 'hosporgancontent', component: HospOrganContentComponent },
  { path: 'hospitalorgan', component: HospitalOrganComponent },
  { path: 'addhospitalorgan', component: HospitalOrganContentComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'parentsapply', component: ParentsApplyComponent},
  { path: 'parentsapplyHB', component: ParentsApplyHBComponent },
  { path: 'parentsapplyAdmin', component: ParentsApplyAdminComponent },
  { path: 'parentsapplycontent/:ContacCaseNO', component: ParentsApplycontentComponent },
  { path: 'parentsApplyContentHB/:ContacCaseNO', component: ParentsApplycontentHBComponent },
  { path: 'parentsApplyContentAdmin/:ContacCaseNO', component: ParentsApplycontentAdminComponent },
  { path: 'kidCaseBase', component: KidCaseBaseComponent },
  { path: 'kidCaseBaseContent/:id', component: KidCaseBaseContentComponent },
  { path: 'addkidCaseBaseContent', component: KidCaseBaseContentComponent },
  { path: 'role', component: RoleComponent },
  { path: 'navbar', component: NavbarComponent },
  { path: 'navbarContent/:id', component: NavbarContentComponent },
  { path: 'addnavbarContent', component: NavbarContentComponent },
  { path: 'news', component: NewsComponent },
  { path: 'newsContent/:id', component: NewsContentComponent },
  { path: 'addnewsContent', component: NewsContentComponent },
  { path: 'program', component: ProgramComponent },
  { path: 'programContent/:id', component: ProgramContentComponent },
  { path: 'addprogramContent', component: ProgramContentComponent },
  { path: 'pgroup', component: PgroupComponent },
  { path: 'pgroupContent/:id', component: PgroupContentComponent },
  { path: 'addpgroupContent', component: PgroupContentComponent },
  { path: 'role', component: RoleComponent },
  { path: 'roleContent/:id', component: RoleContentComponent },
  { path: 'addroleContent', component: RoleContentComponent },
  { path: 'cityContact', component: CityContactComponent },
  { path: 'parentsdownload', component: ParentsDownloadComponent },
  { 
    path: 'hosporgancontent', 
    component: HospOrganContentComponent,
    children: [
      { path: '', component: HospAccountsComponent },  // 預設顯示人員列表
      { path: 'check', component: HospAccountCheckComponent },  // 檢查醫師帳號
      { path: 'add', component: HospAccountsContentComponent } // 顯示新增帳戶表單
    ]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

