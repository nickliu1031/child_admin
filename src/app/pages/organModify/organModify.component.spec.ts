import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganModifyComponent } from './organModify.component';

describe('OrganModifyComponent', () => {
  let component: OrganModifyComponent;
  let fixture: ComponentFixture<OrganModifyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganModifyComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OrganModifyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
