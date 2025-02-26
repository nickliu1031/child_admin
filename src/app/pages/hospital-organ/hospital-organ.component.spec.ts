import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HospitalOrganComponent } from './hospital-organ.component';

describe('HospitalOrganComponent', () => {
  let component: HospitalOrganComponent;
  let fixture: ComponentFixture<HospitalOrganComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HospitalOrganComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HospitalOrganComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});