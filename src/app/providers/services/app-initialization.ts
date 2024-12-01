import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

@Injectable()
export class AppInitializationService {
  private appInitializedSubject = new Subject<void>();
  private isInitialized = false;

  appInitialized() {
    if (!this.isInitialized) {
      this.isInitialized = true;
      this.appInitializedSubject.next();
      this.appInitializedSubject.complete();
    }
  }

  onAppInitialized(): Observable<void> {
    if (this.isInitialized) {
      return new Observable(observer => {
        observer.next();
        observer.complete();
      });
    } else {
      return this.appInitializedSubject.asObservable();
    }
  }
}
