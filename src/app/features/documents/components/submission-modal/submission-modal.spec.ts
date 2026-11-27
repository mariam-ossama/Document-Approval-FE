import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SubmissionModal } from './submission-modal';

describe('SubmissionModal', () => {
  let component: SubmissionModal;
  let fixture: ComponentFixture<SubmissionModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubmissionModal],
    }).compileComponents();

    fixture = TestBed.createComponent(SubmissionModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
