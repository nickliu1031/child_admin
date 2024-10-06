import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  // 控制側邊欄展開/縮回的狀態
  isSidebarOpen = false;

  // 切換側邊欄狀態的方法
  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }
}
