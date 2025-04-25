import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountAddedComponent } from './accountAdded.component';

describe('AccountAddedComponent', () => {
  let component: AccountAddedComponent;
  let fixture: ComponentFixture<AccountAddedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccountAddedComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AccountAddedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
