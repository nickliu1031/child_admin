import { Component, OnInit } from '@angular/core';
import { SidebarService } from '../sidebar-page/sidebar-page.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header-page',
  templateUrl: './header-page.component.html',
  styleUrl: './header-page.component.scss'
})
export class HeaderPageComponent implements OnInit {
  showToggleIcon: boolean = true;

  constructor(private sidebarService: SidebarService, private router: Router) {}

  toggleSidebar() {
    this.sidebarService.toggleSidebar();
  }

  ngOnInit(): void {
    this.router.events.subscribe(() => {
      // Check if the current route is 'login'
      this.showToggleIcon = this.router.url !== '/login';
    });
  }

  logout() {
    this.sidebarService.closeSidebar();
    this.router.navigate(['/login']);
  }
}
