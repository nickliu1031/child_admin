import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganAccountCheckComponent } from './organAccountCheck.component';

describe('OrganAccountCheckComponent', () => {
  let component: OrganAccountCheckComponent;
  let fixture: ComponentFixture<OrganAccountCheckComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OrganAccountCheckComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OrganAccountCheckComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
