import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RevisionAlert } from './revision-alert';

describe('RevisionAlert', () => {
  let component: RevisionAlert;
  let fixture: ComponentFixture<RevisionAlert>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RevisionAlert],
    }).compileComponents();

    fixture = TestBed.createComponent(RevisionAlert);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
