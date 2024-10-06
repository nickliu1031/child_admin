import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KidCaseBaseContentComponent } from './kidCaseBaseContent.component';

describe('KidCaseBaseContentComponent', () => {
  let component: KidCaseBaseContentComponent;
  let fixture: ComponentFixture<KidCaseBaseContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KidCaseBaseContentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(KidCaseBaseContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
