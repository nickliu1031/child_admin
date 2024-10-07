import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CityContactComponent } from './cityContact.component';

describe('CityContactComponent', () => {
  let component: CityContactComponent;
  let fixture: ComponentFixture<CityContactComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CityContactComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CityContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
