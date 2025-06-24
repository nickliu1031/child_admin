import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CaseQueryComponent } from './case-query.component';

describe('CaseQueryComponent', () => {
  let component: CaseQueryComponent;
  let fixture: ComponentFixture<CaseQueryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CaseQueryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CaseQueryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
