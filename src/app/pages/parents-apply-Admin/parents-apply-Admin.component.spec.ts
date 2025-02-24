import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParentsApplyAdminComponent } from './parents-apply-Admin.component';

describe('ParentApplyAdminComponent', () => {
  let component: ParentsApplyAdminComponent;
  let fixture: ComponentFixture<ParentsApplyAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ParentsApplyAdminComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ParentsApplyAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
