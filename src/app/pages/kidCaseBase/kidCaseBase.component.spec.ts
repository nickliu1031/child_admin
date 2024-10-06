import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KidCaseBaseComponent } from './kidCaseBase.component';

describe('KidCaseBaseComponent', () => {
  let component: KidCaseBaseComponent;
  let fixture: ComponentFixture<KidCaseBaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [KidCaseBaseComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(KidCaseBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
