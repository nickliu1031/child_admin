import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CaseReferralComponent } from './case-referral.component';

describe('CaseReferralComponent', () => {
  let component: CaseReferralComponent;
  let fixture: ComponentFixture<CaseReferralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CaseReferralComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CaseReferralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
