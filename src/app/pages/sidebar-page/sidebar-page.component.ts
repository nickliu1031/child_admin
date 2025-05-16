import { Component, OnInit } from '@angular/core';
import { SidebarService } from './sidebar-page.service';
import { AuthService } from '../auth/auth.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { OrganService } from '../../providers/services/organ.service';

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

  isLoggedIn: boolean = false;
  user_obj: any = {};
  ProcessUnit = '0';

  constructor(private sidebarService: SidebarService,
    private authService: AuthService,
    private router: Router,
    private appInitializationService: AppInitializationService,
    private organService: OrganService
  ) { }

  ngOnInit(): void {
    this.appInitializationService.onAppInitialized().subscribe(async () => {
      this.listenForLoginEvents();

      // 頁面載入時就先嘗試取得 user_obj，避免 `ProcessUnit` 為空
      this.user_obj = this.authService.get_usr_obj();
      this.ProcessUnit = this.user_obj?.ProcessUnit || '0';

      // 加入登入檢查
      await this.checkLoginStatus();

    });
  }

  listenForLoginEvents() {
    if (typeof window !== 'undefined') {
      window.addEventListener('sidebar-page:updatemenu', async (evt: any) => {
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

        // 加上這行：重新檢查是否登入
        await this.checkLoginStatus();
      });
    }
  }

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
    if (!(this as any)[`isAccountMenuOpen${selectedMenu}`]) {
      this.closeAllMenu();
      this.openMenu(selectedMenu);
    } else {
      this.closeMenu(selectedMenu);
    }

    this.isSidebarVisible = true;
  }

  async checkLoginStatus() {
    this.isLoggedIn = await this.authService.isAuthenticated();
  }

  closeAllMenu() {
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
  }

  openMenu(item: string) {
    (this as any)[`isAccountMenuOpen${item}`] = true;
  }

  closeMenu(item: string) {
    (this as any)[`isAccountMenuOpen${item}`] = false;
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
    // this.isMenuOpen[groupName] = !this.isMenuOpen[groupName];

    // 先將所有選單關閉
    Object.keys(this.isMenuOpen).forEach(key => {
      this.isMenuOpen[key] = false;
    });

    // 只展開當前點擊的選單
    this.isMenuOpen[groupName] = true;
  }

  organNavigateToPage(): void {
    const user = this.user_obj;

    // 帳號角色：1.醫事司 2.管理中心 3.衛生局主管 4.衛生局個管員 5.醫療院所 6.醫療院所醫師 7.醫師個管員
    if (['1', '2', '3', '5'].includes(user.role_type)) {
      this.router.navigate(['/organManagement']);
    }
    // if (['1', '2', '3'].includes(user.role_type)) {
    //   this.router.navigate(['/organManagement']);
    // } else if (['5'].includes(user.role_type)) {
    //   const OrganName = user.username === null ? "" : user.username;
    //   const OrganCode = user.userHospcode ?? '';
    //   const OrganSno = user.unit_id === null ? "" : user.unit_id;
    //   const OrganRole = user.role_type === null ? "" : user.role_type;

    //   // 存入 sessionStorage，確保不會存入 "null"（字串）
    //   this.organService.setOrganInfo({
    //     OrganName: OrganName,
    //     OrganCode: OrganCode,
    //     OrganSno: OrganSno,
    //     OrganRole: OrganRole
    //   });

    //   this.router.navigate(['/organContent/organModify'], { queryParams: { mode: 'edit' } });
    // }
  }

  organIsRoleAllowed(): boolean {
    return !['4', '6', '7'].includes(this.user_obj.role_type);
  }

  accountNavigateToPage(): void {
    // 帳號角色：1.醫事司 2.管理中心 3.衛生局主管 4.衛生局個管員 5.醫療院所 6.醫療院所醫師 7.醫師個管員
    if (['1', '2', '3', '4', '5'].includes(this.user_obj.role_type)) {
      this.router.navigate(['/accountManagement']);
    }
  }

  accountIsRoleAllowed(): boolean {
    return !['6', '7'].includes(this.user_obj.role_type);
  }

  bindingNavigateToPage(): void {
    // 帳號角色：1.醫事司 2.管理中心 3.衛生局主管 4.衛生局個管員 5.醫療院所 6.醫療院所醫師 7.醫師個管員
    if (['5', '6'].includes(this.user_obj.role_type)) {
      this.router.navigate(['/bindingManagement']);
    }
  }

  bindingIsRoleAllowed(): boolean {
    return !['1', '2', '3', '4', '7'].includes(this.user_obj.role_type);
  }
}
