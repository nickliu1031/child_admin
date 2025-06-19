import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OldCaseManagementComponent } from './old_case_management.component';

describe('OldCaseManagementComponent', () => {
  let component: OldCaseManagementComponent;
  let fixture: ComponentFixture<OldCaseManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OldCaseManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OldCaseManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
