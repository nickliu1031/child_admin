import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CaseBaseComponent } from './case-base.component';

describe('CaseBaseComponent', () => {
  let component: CaseBaseComponent;
  let fixture: ComponentFixture<CaseBaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CaseBaseComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CaseBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
