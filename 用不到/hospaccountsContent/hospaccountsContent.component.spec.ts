import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HospAccountsContentComponent } from './hospaccountsContent.component';

describe('HospAccountsContentComponent', () => {
  let component: HospAccountsContentComponent;
  let fixture: ComponentFixture<HospAccountsContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HospAccountsContentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HospAccountsContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
