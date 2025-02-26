import { Component, OnInit } from '@angular/core';
import { SidebarService } from './sidebar-page.service';
import { AuthService } from '../auth/auth.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';

// 介面定義
interface GroupedPrograms {
  GroupName: string;
  GroupCode: string;
  Programs: Program[];
}

interface Program {
  GroupName: string;
  GroupCode: string;
  ProgramName: string;
  HREF: string;
  // 其他屬性可根據需要添加
}


@Component({
  selector: 'app-sidebar-page',
  templateUrl: './sidebar-page.component.html',
  styleUrl: './sidebar-page.component.scss'
})
export class SidebarPageComponent implements OnInit {
  programs: Program[] = [];

  isMenuOpen: { [key: string]: boolean } = {};
  //isSidebarVisible = false;
  

  user_obj: any = {};
  ProcessUnit = '';

  constructor(private sidebarService: SidebarService,
    private authService: AuthService,
    private router: Router, 
    private appInitializationService: AppInitializationService
  ) { }

  ngOnInit(): void {
    
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.listenForLoginEvents();
      // this.sidebarService.sidebarVisible$.subscribe(visible => {
      //   this.isSidebarVisible = true;
      // });

      // this.sidebarService.sidebarVisible$.subscribe(visible => {
      //   // Set sidebar visibility only if the current URL is not '/login'
        
      //   if (this.router.url == '/') {
      //     this.isSidebarVisible = visible;
      //   } else {
      //     this.isSidebarVisible = visible;
      //   }
      // });

      // this.authService.getPrograms().subscribe(data => {
      //   this.programs = this.groupBy(data, 'GroupName'); // Group by group name
      // });

      this.user_obj = this.authService.get_usr_obj();
      if (this.user_obj.unit_id === 0 && this.user_obj.ProcessUnit === null) {
        this.ProcessUnit = '0'
      } else {
        this.ProcessUnit = this.user_obj.ProcessUnit;
      }
    });
  }

  listenForLoginEvents() {
    window.addEventListener('sidebar-page:updatemenu', (evt: any) => {
      this.user_obj = this.authService.get_usr_obj();
      this.ProcessUnit = this.user_obj.ProcessUnit;
    });
  }

  // getSidebarClass() {
  //   return this.isSidebarVisible ? 'sidebar active' : 'sidebar';
  // }

  getSidebarClass() {
    // 判斷是否為登入頁
    const isLoginPage = this.router.url === '/login';
    
    if (isLoginPage) {
      // 登入頁 - 完全隱藏 sidebar (0px)
      return 'sidebar';
    } else if (this.isSidebarVisible) {
      // 已登入且展開狀態 - 寬度 250px
      return 'sidebar logged-in active';
    } else {
      // 已登入但折疊狀態 - 寬度 40px
      return 'sidebar logged-in';
    }
  }

  isSidebarVisible = false;

  toggleSidebar() {
    this.isSidebarVisible = !this.isSidebarVisible;
  }

  isAccountMenuOpen1 = false; // 用來控制次選單顯示狀態

  toggleAccountMenu1() {
    this.isAccountMenuOpen1 = !this.isAccountMenuOpen1; // 點擊切換次選單顯示/隱藏
  }

  isAccountMenuOpen2 = false; // 用來控制次選單顯示狀態

  toggleAccountMenu2() {
    this.isAccountMenuOpen2 = !this.isAccountMenuOpen2; // 點擊切換次選單顯示/隱藏
  }

  isAccountMenuOpen3 = false; // 用來控制次選單顯示狀態

  toggleAccountMenu3() {
    this.isAccountMenuOpen3 = !this.isAccountMenuOpen3; // 點擊切換次選單顯示/隱藏
  }

  isAccountMenuOpen4 = false; // 用來控制次選單顯示狀態

  toggleAccountMenu4() {
    this.isAccountMenuOpen4 = !this.isAccountMenuOpen4; // 點擊切換次選單顯示/隱藏
  }

  isAccountMenuOpen5 = false; // 用來控制次選單顯示狀態

  toggleAccountMenu5() {
    this.isAccountMenuOpen5 = !this.isAccountMenuOpen5; // 點擊切換次選單顯示/隱藏
  }

  isAccountMenuOpen6 = false; // 用來控制次選單顯示狀態

  toggleAccountMenu6() {
    this.isAccountMenuOpen6 = !this.isAccountMenuOpen6; // 點擊切換次選單顯示/隱藏
  }

  isAccountMenuOpen7 = false; // 用來控制次選單顯示狀態

  toggleAccountMenu7() {
    this.isAccountMenuOpen7 = !this.isAccountMenuOpen7; // 點擊切換次選單顯示/隱藏
  }

  isAccountMenuOpen8 = false; // 用來控制次選單顯示狀態

  toggleAccountMenu8() {
    this.isAccountMenuOpen8 = !this.isAccountMenuOpen8; // 點擊切換次選單顯示/隱藏
  }

  isAccountMenuOpen9 = false; // 用來控制次選單顯示狀態

  toggleAccountMenu9() {
    this.isAccountMenuOpen9 = !this.isAccountMenuOpen9; // 點擊切換次選單顯示/隱藏
  }

  isAccountMenuOpen10 = false; // 用來控制次選單顯示狀態

  toggleAccountMenu10() {
    this.isAccountMenuOpen10 = !this.isAccountMenuOpen10; // 點擊切換次選單顯示/隱藏
  }



  /// Group programs by GroupName
  groupBy(array: any[], key: string): any[] {
    return array.reduce((result, currentValue) => {
      const group = result.find((r: GroupedPrograms) => r.GroupName === currentValue[key]);
      if (!group) {
        result.push({
          GroupName: currentValue.GroupName,
          GroupCode: currentValue.GroupCode,
          Programs: [currentValue]
        });
      } else {
        group.Programs.push(currentValue);
      }
      return result;
    }, []);
  }

  toggleMenu(groupName: string): void {
    this.isMenuOpen[groupName] = !this.isMenuOpen[groupName];
  }
}
