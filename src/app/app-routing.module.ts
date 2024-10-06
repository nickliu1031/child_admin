import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { UseracCountComponent } from './pages/useraccount/useraccount.component';
import { ParentsApplyComponent } from './pages/parents-apply/parents-apply.component';
import { ParentsApplycontentComponent } from './pages/parents-applycontent/parents-applycontent.component';
import { UseraccountcontentComponent } from './pages/useraccountcontent/useraccountcontent.component';
import { KidCaseBaseComponent } from './pages/kidCaseBase/kidCaseBase.component';
import { KidCaseBaseContentComponent } from './pages/kidCaseBaseContent/kidCaseBaseContent.component';


const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'useraccount', component: UseracCountComponent },
  { path: 'useraccountcontent/:id', component: UseraccountcontentComponent },
  { path: 'adduseraccountcontent', component: UseraccountcontentComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'parentsapply', component: ParentsApplyComponent },
  { path: 'parentsapplycontent/:ContacCaseNO', component: ParentsApplycontentComponent },
  { path: 'kidCaseBase', component: KidCaseBaseComponent },
  { path: 'kidCaseBaseContent/:id', component: KidCaseBaseContentComponent },
  { path: 'addkidCaseBaseContent', component: KidCaseBaseContentComponent },
  
  
  
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

