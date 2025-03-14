import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganAccountAddedComponent } from './organAccountAdded.component';

describe('OrganAccountAddedComponent', () => {
  let component: OrganAccountAddedComponent;
  let fixture: ComponentFixture<OrganAccountAddedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganAccountAddedComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OrganAccountAddedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
