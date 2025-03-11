import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganAccountListComponent } from './organAccountList.component';

describe('OrganAccountListComponent', () => {
  let component: OrganAccountListComponent;
  let fixture: ComponentFixture<OrganAccountListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganAccountListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OrganAccountListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
