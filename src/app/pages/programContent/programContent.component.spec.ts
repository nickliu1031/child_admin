import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProgramContentComponent } from './programContent.component';

describe('ProgramContentComponent', () => {
  let component: ProgramContentComponent;
  let fixture: ComponentFixture<ProgramContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProgramContentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ProgramContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
