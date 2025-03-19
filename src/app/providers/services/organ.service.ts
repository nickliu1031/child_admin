import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class OrganService {
  setOrganName(name: string) {
    sessionStorage.setItem('OrganName', name);
  }

  getOrganName(): string | null {
    return sessionStorage.getItem('OrganName');
  }

  setOrganCode(code: string) {
    sessionStorage.setItem('OrganCode', code);
  }

  getOrganCode(): string | null {
    return sessionStorage.getItem('OrganCode');
  }

  clearOrganData() {
    sessionStorage.removeItem('OrganName');
    sessionStorage.removeItem('OrganCode');
  }
}
