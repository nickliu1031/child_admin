import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BindingManagementComponent } from './bindingManagement.component';

describe('BindingManagementComponent', () => {
  let component: BindingManagementComponent;
  let fixture: ComponentFixture<BindingManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BindingManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BindingManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
