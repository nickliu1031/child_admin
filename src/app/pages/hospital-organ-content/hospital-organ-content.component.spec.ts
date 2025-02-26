import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HospitalOrganContentComponent } from './hospital-organ-content.component';

describe('HospitalOrganContentComponent', () => {
  let component: HospitalOrganContentComponent;
  let fixture: ComponentFixture<HospitalOrganContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HospitalOrganContentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HospitalOrganContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});