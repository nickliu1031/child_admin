import { Component, OnInit } from '@angular/core';
import { SidebarService } from './sidebar-page.service';
import { AuthService } from '../auth/auth.service';
import { Router } from '@angular/router';
import { AppInitializationService } from '../../providers/services/app-initialization';
import { SweetAlertService } from '../../providers/services/sweetalert.service';
import { OrganService } from '../../providers/services/organ.service';
import { CommonApiService } from '../../providers/services/common-api.service';
import { list } from '../../providers/report_list';
import { distinctUntilChanged, filter } from 'rxjs';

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

  canShowHospitalManagement: boolean = false;
  permissions: { [key: string]: boolean } = {};
  reports: any = [];

  constructor(private sidebarService: SidebarService,
    private authService: AuthService,
    private router: Router,
    private appInitializationService: AppInitializationService,
    private organService: OrganService,
    private commonApiService: CommonApiService,
    private sweetAlertService: SweetAlertService,
  ) {
    this.reports = list;
  }

  // ngOnInit(): void {
  //   // ✅ 動態監聽登入使用者變更（首次或切換帳號皆會觸發）
  //   this.authService.getUserObservable()
  //     .pipe(
  //       filter(user => !!user), // 過濾 null
  //       distinctUntilChanged()  // 避免同一個 user 重複觸發
  //     )
  //     .subscribe(user => {
  //       this.user_obj = user;
  //       this.ProcessUnit = user.ProcessUnit || '0';
  //       this.updatePermissions(user);
  //     });

  //   // ✅ 系統初始化完成時額外處理（如首次登入、重新整理）
  //   this.appInitializationService.onAppInitialized().subscribe(async () => {
  //     this.listenForLoginEvents();

  //     const user = this.authService.get_usr_obj();
  //     if (user) {
  //       this.user_obj = user;
  //       this.ProcessUnit = user.ProcessUnit || '0';
  //       await this.checkLoginStatus();
  //       this.updatePermissions(user);
  //     }
  //   });
  // }

  ngOnInit(): void {
    // 先等待系統初始化完成
    this.appInitializationService.onAppInitialized().subscribe(async () => {

      this.listenForLoginEvents();

      try {
        // 使用 await 等待 Promise 完成
        const user = await this.authService.get_usr_obj();

        if (user && typeof user === 'object' && !Array.isArray(user)) {
          this.user_obj = user;
          this.ProcessUnit = user.ProcessUnit || '0';

          await this.checkLoginStatus();
          await this.updatePermissions(user);
        } else {
          await this.handleUserNotFound();
        }
      } catch (error) {
        await this.handleUserNotFound();
      }

      // 然後訂閱後續的用戶變更
      this.authService.getUserObservable()
        .pipe(distinctUntilChanged())
        .subscribe(async userObservable => {

          try {
            // 檢查是否也是 Promise
            const user = userObservable instanceof Promise ? await userObservable : userObservable;

            if (user && typeof user === 'object' && !Array.isArray(user)) {
              this.user_obj = user;
              this.ProcessUnit = user.ProcessUnit || '0';
              await this.updatePermissions(user);
            } else {
              // 處理登出情況
              this.user_obj = {};
              this.ProcessUnit = '0';
              this.permissions = {};
            }
          } catch (error) {
            this.user_obj = {};
            this.ProcessUnit = '0';
            this.permissions = {};
          }
        });
    });
  }

  private async handleUserNotFound(): Promise<void> {
    // 嘗試從其他地方取得用戶資料
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    // console.log('Token 存在:', !!token);

    if (token) {
      // console.log('嘗試延遲重新取得用戶資料...');

      // 多次重試
      for (let i = 0; i < 5; i++) {
        await new Promise(resolve => setTimeout(resolve, 300 * (i + 1))); // 遞增延遲

        try {
          const retryUser = await this.authService.get_usr_obj();
          // console.log(`第 ${i + 1} 次重試取得的用戶資料:`, retryUser);

          if (retryUser && typeof retryUser === 'object' && !Array.isArray(retryUser)) {
            this.user_obj = retryUser;
            this.ProcessUnit = retryUser.ProcessUnit || '0';
            await this.checkLoginStatus();
            await this.updatePermissions(retryUser);
            return; // 成功後退出
          }
        } catch (error) {
          console.log(`第 ${i + 1} 次重試失敗:`, error);
        }
      }

      console.log('所有重試都失敗，可能需要重新登入');
    }
  }

  openNewWindow() {
    // 取得教育訓練連結
    const ssoParams = {
      firstName: this.user_obj.useraccount,
      lastName: this.user_obj.useraccount,
      username: this.user_obj.useraccount,
      email: this.user_obj.email,
    };
    // 請確認已注入 CommonApiService
    this.commonApiService.generateSsoUrl(ssoParams).subscribe({
      next: (res) => {
        window.open(res.loginUrl, 'blank');
      },
      error: async (err) => {
        await this.sweetAlertService.showError('SSO URL 取得失敗:' + err.message);
      }
    });
  }
  // ngOnInit(): void {
  //   // 🔔 訂閱使用者資訊，一旦變更就重新處理權限
  //   this.authService.getUserObservable().subscribe(user => {
  //     if (user) {
  //       this.user_obj = user;
  //       this.ProcessUnit = this.user_obj?.ProcessUnit || '0';

  //       // 重新取得權限
  //       this.loadPermissions('/organManagement', user.role_type, 'organManagement');
  //       this.loadPermissions('/accountManagement', user.role_type, 'accountManagement');
  //       this.loadPermissions('/bindingManagement', user.role_type, 'bindingManagement');
  //       this.loadPermissions('/parentsapplyAdmin', user.role_type, 'parentsapplyAdmin');
  //       this.loadPermissions('/parentsapplyHB', user.role_type, 'parentsapplyHB');
  //       this.loadPermissions('/parentsapply', user.role_type, 'parentsapply');
  //     }
  //   });

  //   this.appInitializationService.onAppInitialized().subscribe(async () => {
  //     this.listenForLoginEvents();

  //     this.user_obj = this.authService.get_usr_obj();
  //     this.ProcessUnit = this.user_obj?.ProcessUnit || '0';

  //     await this.checkLoginStatus();

  //     if (this.user_obj) {
  //       await this.loadPermissions('/organManagement', this.user_obj.role_type, 'organManagement');
  //       await this.loadPermissions('/accountManagement', this.user_obj.role_type, 'accountManagement');
  //       await this.loadPermissions('/bindingManagement', this.user_obj.role_type, 'bindingManagement');
  //       await this.loadPermissions('/parentsapplyAdmin', this.user_obj.role_type, 'parentsapplyAdmin');
  //       await this.loadPermissions('/parentsapplyHB', this.user_obj.role_type, 'parentsapplyHB');
  //       await this.loadPermissions('/parentsapply', this.user_obj.role_type, 'parentsapply');
  //     }
  //   });
  // }

  getRolePrefix(): string {
    const roleType = this.user_obj.role_type;
    switch (roleType) {
      // case '1':
      // case '2':
      //   return '管理中心';
      case '3':
      case '4':
        return '衛生局';
      case '5':
      case '6':
      case '7':
        return '醫師';
      default:
        return '';
    }
  }


  async loadPermissions(path: string, roletype: string, key: string): Promise<void> {
    if (!roletype) {
      this.permissions[key] = false;
      return;
    }

    const data_import = { basePath: path, role_type: roletype };

    try {
      const allowed = await this.authService.getAllowedRoles(data_import);
      this.permissions[key] = allowed === true;

    } catch (error) {
      console.error(`取得 ${key} 權限失敗`, error);
      this.permissions[key] = false;
    }
  }

  private async updatePermissions(user: any): Promise<void> {
    const roleType = user?.role_type;
    if (!roleType) {
      // 清空權限
      Object.keys(this.permissions).forEach(key => {
        this.permissions[key] = false;
      });
      return;
    }

    const permissionsToCheck = [
      { path: '/organManagement', key: 'organManagement' },
      { path: '/accountManagement', key: 'accountManagement' },
      { path: '/bindingManagement', key: 'bindingManagement' },
      { path: '/parentsapplyAdmin', key: 'parentsapplyAdmin' },
      { path: '/parentsapplyHB', key: 'parentsapplyHB' },
      { path: '/parentsapply', key: 'parentsapply' },
      { path: '/birthnotification', key: 'nationlists' },
      { path: '/videos', key: 'maintain' },
      { path: '/dashboard', key: 'dashboard' },
      { path: '/dashboard-Bureau', key: 'dashboard-Bureau' },
      { path: '/HRPregnancyMgmt', key: 'HRPregnancyMgmt' },
      { path: '/LBWInfantMgmt', key: 'LBWInfantMgmt' },
      { path: '/SSafetyNetMgmt', key: 'SSafetyNetMgmt' },
      { path: '/LDesignatedMgmt', key: 'LDesignatedMgmt' },
      { path: '/creditsearch', key: 'creditsearch' },
    ];

    // 使用 Promise.all 並行處理所有權限檢查
    await Promise.all(
      permissionsToCheck.map(({ path, key }) =>
        this.loadPermissions(path, roleType, key)
      )
    );
  }

  // private async updatePermissions(user: any): Promise<void> {
  //   const roleType = user?.role_type;
  //   if (!roleType) return;

  //   const permissionsToCheck = [
  //     { path: '/organManagement', key: 'organManagement' },
  //     { path: '/accountManagement', key: 'accountManagement' },
  //     { path: '/bindingManagement', key: 'bindingManagement' },
  //     { path: '/parentsapplyAdmin', key: 'parentsapplyAdmin' },
  //     { path: '/parentsapplyHB', key: 'parentsapplyHB' },
  //     { path: '/parentsapply', key: 'parentsapply' },
  //     { path: '/birthnotification', key: 'nationlists' },
  //     { path: '/videos', key: 'maintain' },
  //     { path: '/dashboard', key: 'dashboard' },
  //     { path: '/dashboard-Bureau', key: 'dashboard-Bureau' },
  //   ];

  //   for (const { path, key } of permissionsToCheck) {
  //     await this.loadPermissions(path, roleType, key);
  //   }
  // }


  // async loadPermissions(path: string, roletype: string, key: string): Promise<void> {
  //   const data_import = {
  //     basePath: path,
  //     role_type: roletype
  //   };

  //   try {
  //     const allowed = await this.authService.getAllowedRoles(data_import);
  //     this.permissions[key] = allowed === true;
  //   } catch (error) {
  //     console.error(`取得 ${key} 權限失敗`, error);
  //     this.permissions[key] = false;
  //   }
  // }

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
  isAccountMenuOpen11 = false;
  isAccountMenuOpen12 = false;
  isAccountMenuOpen13 = false;
  isAccountMenuOpen14 = false;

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
      this.isAccountMenuOpen11 = false;
      this.isAccountMenuOpen12 = false;
      this.isAccountMenuOpen13 = false;
      this.isAccountMenuOpen14 = false;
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
    this.isAccountMenuOpen11 = false;
    this.isAccountMenuOpen12 = false;
    this.isAccountMenuOpen13 = false;
    this.isAccountMenuOpen14 = false;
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

  isRoleAllow(): boolean {
    const useraccount = this.user_obj?.useraccount;
    return useraccount === 'devadmin';
  }

  // organNavigateToPage(): void {
  //   this.router.navigate(['/organManagement']);
  // }

  // accountNavigateToPage(): void {
  //   this.router.navigate(['/accountManagement']);
  // }

  // bindingNavigateToPage(): void {
  //   this.router.navigate(['/bindingManagement']);
  // }
}
