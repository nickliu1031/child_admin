import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ParentsDownloadComponent } from './parents-download.component';

describe('ParentsDownloadComponent', () => {
  let component: ParentsDownloadComponent;
  let fixture: ComponentFixture<ParentsDownloadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ParentsDownloadComponent ],
      imports: [
        ReactiveFormsModule,
        FormsModule
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ParentsDownloadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.currentPage).toBe(1);
    expect(component.totalPages).toBe(40);
    expect(component.totalItems).toBe(397);
    expect(component.downloadList.length).toBeGreaterThan(0);
  });

  it('should handle search', () => {
    const keyword = 'test';
    component.searchForm.get('keyword')?.setValue(keyword);
    
    spyOn(console, 'log');
    component.onSearch();
    
    expect(console.log).toHaveBeenCalledWith('搜尋關鍵字:', keyword);
  });

  it('should handle page navigation', () => {
    component.goToPage(2);
    expect(component.currentPage).toBe(2);

    component.goToPage(0);
    expect(component.currentPage).toBe(2); // 不應變更到無效頁碼

    component.goToPage(41);
    expect(component.currentPage).toBe(2); // 不應變更到超出範圍的頁碼
  });

  it('should handle specific page navigation', () => {
    component.goToPageNumber = 5;
    component.goToSpecificPage();
    expect(component.currentPage).toBe(5);

    component.goToPageNumber = 0;
    component.goToSpecificPage();
    expect(component.currentPage).toBe(5); // 不應變更到無效頁碼
  });
});