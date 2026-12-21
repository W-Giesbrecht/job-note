import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimeOverview } from './time-overview';

describe('TimeOverview', () => {
  let component: TimeOverview;
  let fixture: ComponentFixture<TimeOverview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimeOverview],
    }).compileComponents();

    fixture = TestBed.createComponent(TimeOverview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
