import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChildCaseInquiryComponent } from './child-case-inquiry.component';

describe('ChildCaseInquiryComponent', () => {
  let component: ChildCaseInquiryComponent;
  let fixture: ComponentFixture<ChildCaseInquiryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChildCaseInquiryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ChildCaseInquiryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
