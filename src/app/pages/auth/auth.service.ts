import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser: any;

  user_obj = {
    'priorityHospcode': '1501010010',
    'TransferHospsName': '博仁綜合醫院',
    'priorityCitycode': '01',
    'priorityAreacode': '0101',
    'TransferHospsDT': '2024-09-29T06:11:38.925Z',
    'ProcessUnit': '2',   // 1:衛生局 /2: 醫療院所
  }

  constructor(private http: HttpClient) { }

  login(username: string, password: string): Observable<any> {
    // Replace this with actual API call to your backend
    return this.http.post<any>('/api/login', { username, password }).pipe(
      tap(user => this.currentUser = user)
    );
  }

  getPrograms(): Observable<any> {
    // Fetch available programs for logged-in user
    if (!this.currentUser) {
      return of([]); // Return empty if no user logged in
    }
    return this.http.get<any>(`/api/programs/${this.currentUser.accountId}`);
  }

  isAuthenticated(): boolean {
    return !!this.currentUser; // Check if user is logged in
  }

  get_usr_obj() {
    return this.user_obj;
  }
}
