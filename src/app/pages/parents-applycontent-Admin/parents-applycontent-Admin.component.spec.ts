import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParentsApplycontentAdminComponent } from './parents-applycontent-Admin.component';

describe('ParentsApplycontentAdminComponent', () => {
  let component: ParentsApplycontentAdminComponent;
  let fixture: ComponentFixture<ParentsApplycontentAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParentsApplycontentAdminComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ParentsApplycontentAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
