import { Component, OnInit, signal } from '@angular/core';
import { AuthService } from './pages/auth/auth.service';
import { AppInitializationService } from './providers/services/app-initialization';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  start = signal(false);
  constructor(
    private authService: AuthService,
    private appInitializationService: AppInitializationService,
  ) {
  }

  // 控制側邊欄展開/縮回的狀態
  isSidebarOpen = false;

  async ngOnInit() {
    await this.authService.get_storage_usr();
    this.appInitializationService.appInitialized();
    this.start.set(true);
  }

  // 切換側邊欄狀態的方法
  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }
}
