import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { UseracCountComponent } from './pages/useraccount/useraccount.component';
import { ParentsApplyComponent } from './pages/parents-apply/parents-apply.component';
import { ParentsApplyHBComponent } from './pages/parents-apply-HB/parents-apply-HB.component';
import { ParentsApplycontentComponent } from './pages/parents-applycontent/parents-applycontent.component';
import { ParentsApplycontentHBComponent } from './pages/parents-applycontent-HB/parents-applycontent-HB.component';
import { UseraccountcontentComponent } from './pages/useraccountcontent/useraccountcontent.component';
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



const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'useraccount', component: UseracCountComponent },
  { path: 'useraccountcontent/:id', component: UseraccountcontentComponent },
  { path: 'adduseraccountcontent', component: UseraccountcontentComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'parentsapply', component: ParentsApplyComponent},
  { path: 'parentsapplyHB', component: ParentsApplyHBComponent },
  { path: 'parentsapplycontent/:ContacCaseNO', component: ParentsApplycontentComponent },
  { path: 'parentsApplyContentHB/:ContacCaseNO', component: ParentsApplycontentHBComponent },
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
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

