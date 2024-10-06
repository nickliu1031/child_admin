import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UseraccountcontentComponent } from './useraccountcontent.component';

describe('UseraccountcontentComponent', () => {
  let component: UseraccountcontentComponent;
  let fixture: ComponentFixture<UseraccountcontentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UseraccountcontentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UseraccountcontentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
