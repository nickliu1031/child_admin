import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganManagementComponent } from './organManagement.component';

describe('OrganManagementComponent', () => {
  let component: OrganManagementComponent;
  let fixture: ComponentFixture<OrganManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OrganManagementComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OrganManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
