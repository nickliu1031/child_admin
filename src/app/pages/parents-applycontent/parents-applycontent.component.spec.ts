import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParentsApplycontentComponent } from './parents-applycontent.component';

describe('ParentsApplycontentComponent', () => {
  let component: ParentsApplycontentComponent;
  let fixture: ComponentFixture<ParentsApplycontentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ParentsApplycontentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ParentsApplycontentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
