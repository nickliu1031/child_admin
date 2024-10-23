import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParentsApplyHBComponent } from './parents-apply-HB.component';

describe('ParentApplyHBComponent', () => {
  let component: ParentsApplyHBComponent;
  let fixture: ComponentFixture<ParentsApplyHBComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ParentsApplyHBComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ParentsApplyHBComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
