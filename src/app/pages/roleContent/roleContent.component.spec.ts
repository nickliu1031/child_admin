import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoleContentComponent } from './roleContent.component';

describe('RoleContentComponent', () => {
  let component: RoleContentComponent;
  let fixture: ComponentFixture<RoleContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoleContentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RoleContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
