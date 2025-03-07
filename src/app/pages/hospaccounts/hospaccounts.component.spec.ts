import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HospAccountsComponent } from './hospaccounts.component';

describe('HospAccountsComponent', () => {
  let component: HospAccountsComponent;
  let fixture: ComponentFixture<HospAccountsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HospAccountsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HospAccountsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
