import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParentsApplyComponent } from './parents-apply.component';

describe('ParentApplyComponent', () => {
  let component: ParentsApplyComponent;
  let fixture: ComponentFixture<ParentsApplyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ParentsApplyComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ParentsApplyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
