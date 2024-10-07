import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PgroupComponent } from './pgroup.component';

describe('PgroupComponent', () => {
  let component: PgroupComponent;
  let fixture: ComponentFixture<PgroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PgroupComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
