import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PgroupContentComponent } from './pgroupContent.component';

describe('PgroupContentComponent', () => {
  let component: PgroupContentComponent;
  let fixture: ComponentFixture<PgroupContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PgroupContentComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PgroupContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
