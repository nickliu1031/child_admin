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
  ProcessUnit = '0';

  constructor(private sidebarService: SidebarService,
    private authService: AuthService,
    private router: Router, 
    private appInitializationService: AppInitializationService
  ) { }

  ngOnInit(): void {    
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.listenForLoginEvents();

      // 頁面載入時就先嘗試取得 user_obj，避免 `ProcessUnit` 為空
      this.user_obj = this.authService.get_usr_obj();
      this.ProcessUnit = this.user_obj?.ProcessUnit || '0';
      
    });
  }
  
  listenForLoginEvents() {
    if (typeof window !== 'undefined') {
      window.addEventListener('sidebar-page:updatemenu', (evt: any) => {
        this.user_obj = this.authService.get_usr_obj();
    
        if (!this.user_obj) {
          this.ProcessUnit = '0'; // user_obj 為 null 或 undefined，使用預設值
          return;
        }
    
        if (this.user_obj.unit_id === 0 && this.user_obj.ProcessUnit === null) {
          this.ProcessUnit = '0';
        } else {
          this.ProcessUnit = this.user_obj.ProcessUnit || '0'; // 確保不會是 null
        }
      });
    }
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
  isAccountMenuOpen1 = false;
  isAccountMenuOpen2 = false;
  isAccountMenuOpen3 = false;
  isAccountMenuOpen4 = false;
  isAccountMenuOpen5 = false;
  isAccountMenuOpen6 = false;
  isAccountMenuOpen7 = false;
  isAccountMenuOpen8 = false;
  isAccountMenuOpen9 = false;
  isAccountMenuOpen10 = false;

  toggleSidebar() {
    if (this.isSidebarVisible) {
      // 若側邊欄目前是展開的，則縮起並關閉所有子選單
      this.isSidebarVisible = false;
      
      // 遍歷所有次選單變數，將它們設為 `false`
      this.isAccountMenuOpen1 = false;
      this.isAccountMenuOpen2 = false;
      this.isAccountMenuOpen3 = false;
      this.isAccountMenuOpen4 = false;
      this.isAccountMenuOpen5 = false;
      this.isAccountMenuOpen6 = false;
      this.isAccountMenuOpen7 = false;
      this.isAccountMenuOpen8 = false;
      this.isAccountMenuOpen9 = false;
      this.isAccountMenuOpen10 = false;
    } else {
      // 若側邊欄目前是縮起的，則展開
      this.isSidebarVisible = true;
    }
  }

  toggleAccountMenu(selectedMenu: string) {
    // 先關閉所有選單
    this.isAccountMenuOpen1 = false;
    this.isAccountMenuOpen2 = false;
    this.isAccountMenuOpen3 = false;
    this.isAccountMenuOpen4 = false;
    this.isAccountMenuOpen5 = false;
    this.isAccountMenuOpen6 = false;
    this.isAccountMenuOpen7 = false;
    this.isAccountMenuOpen8 = false;
    this.isAccountMenuOpen9 = false;
    this.isAccountMenuOpen10 = false;
  
    // 根據選擇的選單打開對應的選單
    if (selectedMenu === '1') {
      this.isAccountMenuOpen1 = true;
    } else if (selectedMenu === '2') {
      this.isAccountMenuOpen2 = true;
    } else if (selectedMenu === '3') {
      this.isAccountMenuOpen3 = true;
    } else if (selectedMenu === '4') {
      this.isAccountMenuOpen4 = true;
    } else if (selectedMenu === '5') {
      this.isAccountMenuOpen5 = true;
    } else if (selectedMenu === '6') {
      this.isAccountMenuOpen6 = true;
    } else if (selectedMenu === '7') {
      this.isAccountMenuOpen7 = true;
    } else if (selectedMenu === '8') {
      this.isAccountMenuOpen8 = true;
    } else if (selectedMenu === '9') {
      this.isAccountMenuOpen9 = true;
    } else if (selectedMenu === '10') {
      this.isAccountMenuOpen10 = true;
    }

    this.isSidebarVisible = true;
  }

   // 用來控制次選單顯示狀態

  // toggleAccountMenu1() {
  //   this.isSidebarVisible = true;
  //   this.isAccountMenuOpen1 = !this.isAccountMenuOpen1; // 點擊切換次選單顯示/隱藏
  // }

  // isAccountMenuOpen2 = false; // 用來控制次選單顯示狀態

  // toggleAccountMenu2() {
  //   this.isSidebarVisible = true;
  //   this.isAccountMenuOpen2 = !this.isAccountMenuOpen2; // 點擊切換次選單顯示/隱藏
  // }

  // isAccountMenuOpen3 = false; // 用來控制次選單顯示狀態

  // toggleAccountMenu3() {
  //   this.isSidebarVisible = true;
  //   this.isAccountMenuOpen3 = !this.isAccountMenuOpen3; // 點擊切換次選單顯示/隱藏
  // }

  // isAccountMenuOpen4 = false; // 用來控制次選單顯示狀態

  // toggleAccountMenu4() {
  //   this.isAccountMenuOpen4 = !this.isAccountMenuOpen4; // 點擊切換次選單顯示/隱藏
  // }

  // isAccountMenuOpen5 = false; // 用來控制次選單顯示狀態

  // toggleAccountMenu5() {
  //   this.isAccountMenuOpen5 = !this.isAccountMenuOpen5; // 點擊切換次選單顯示/隱藏
  // }

  // isAccountMenuOpen6 = false; // 用來控制次選單顯示狀態

  // toggleAccountMenu6() {
  //   this.isAccountMenuOpen6 = !this.isAccountMenuOpen6; // 點擊切換次選單顯示/隱藏
  // }

  // isAccountMenuOpen7 = false; // 用來控制次選單顯示狀態

  // toggleAccountMenu7() {
  //   this.isAccountMenuOpen7 = !this.isAccountMenuOpen7; // 點擊切換次選單顯示/隱藏
  // }

  // isAccountMenuOpen8 = false; // 用來控制次選單顯示狀態

  // toggleAccountMenu8() {
  //   this.isAccountMenuOpen8 = !this.isAccountMenuOpen8; // 點擊切換次選單顯示/隱藏
  // }

  // isAccountMenuOpen9 = false; // 用來控制次選單顯示狀態

  // toggleAccountMenu9() {
  //   this.isAccountMenuOpen9 = !this.isAccountMenuOpen9; // 點擊切換次選單顯示/隱藏
  // }

  // isAccountMenuOpen10 = false; // 用來控制次選單顯示狀態

  // toggleAccountMenu10() {
  //   this.isSidebarVisible = true;
  //   this.isAccountMenuOpen10 = !this.isAccountMenuOpen10; // 點擊切換次選單顯示/隱藏
  // }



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
    // this.isMenuOpen[groupName] = !this.isMenuOpen[groupName];

    // 先將所有選單關閉
  Object.keys(this.isMenuOpen).forEach(key => {
    this.isMenuOpen[key] = false;
  });

  // 只展開當前點擊的選單
  this.isMenuOpen[groupName] = true;
  }
}
