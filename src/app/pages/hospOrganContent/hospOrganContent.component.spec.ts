import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HospOrganContentComponent } from './hospOrganContent.component';

describe('HospOrganContentComponent', () => {
  let component: HospOrganContentComponent;
  let fixture: ComponentFixture<HospOrganContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HospOrganContentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HospOrganContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
