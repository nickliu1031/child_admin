import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HospAccountCheckComponent } from './hospaccountCheck.component';

describe('HospAccountCheckComponent', () => {
  let component: HospAccountCheckComponent;
  let fixture: ComponentFixture<HospAccountCheckComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HospAccountCheckComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HospAccountCheckComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
