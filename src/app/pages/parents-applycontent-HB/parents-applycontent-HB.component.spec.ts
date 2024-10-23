import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParentsApplycontentHBComponent } from './parents-applycontent-HB.component';

describe('ParentsApplycontentHBComponent', () => {
  let component: ParentsApplycontentHBComponent;
  let fixture: ComponentFixture<ParentsApplycontentHBComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParentsApplycontentHBComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ParentsApplycontentHBComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
