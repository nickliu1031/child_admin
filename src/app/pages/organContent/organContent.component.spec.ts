import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganContentComponent } from './organContent.component';

describe('OrganContentComponent', () => {
  let component: OrganContentComponent;
  let fixture: ComponentFixture<OrganContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganContentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(OrganContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
