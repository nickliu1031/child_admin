import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UseracCountComponent } from './useraccount.component';

describe('UseracCountComponent', () => {
  let component: UseracCountComponent;
  let fixture: ComponentFixture<UseracCountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UseracCountComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UseracCountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
