import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganAddedComponent } from './organAdded.component';

describe('OrganAddedComponent', () => {
  let component: OrganAddedComponent;
  let fixture: ComponentFixture<OrganAddedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganAddedComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OrganAddedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
