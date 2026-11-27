import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SubmitDocument } from './submit-document';

describe('SubmitDocument', () => {
  let component: SubmitDocument;
  let fixture: ComponentFixture<SubmitDocument>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubmitDocument],
    }).compileComponents();

    fixture = TestBed.createComponent(SubmitDocument);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
