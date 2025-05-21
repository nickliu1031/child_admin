import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProphylaxisRecordComponent } from './prophylaxis-record.component';

describe('ProphylaxisRecordComponent', () => {
  let component: ProphylaxisRecordComponent;
  let fixture: ComponentFixture<ProphylaxisRecordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProphylaxisRecordComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ProphylaxisRecordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
