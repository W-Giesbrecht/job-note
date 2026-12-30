import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimeTracking } from './time-tracking';
import { TimeService } from '../../services/time';

describe('TimeTracking', () => {
  let component: TimeTracking;
  let fixture: ComponentFixture<TimeTracking>;

  beforeEach(async () => {
    localStorage.clear();
    window.scrollTo = () => {}; // in jsdom nicht vorhanden
    await TestBed.configureTestingModule({
      imports: [TimeTracking],
    }).compileComponents();

    fixture = TestBed.createComponent(TimeTracking);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use today as default date', () => {
    component.saveEntry();
    const [entry] = TestBed.inject(TimeService).getEntries();
    expect(entry.date).toBe(new Date().toLocaleDateString('de-DE'));
  });

  it('should save a shift for the selected date', () => {
    component.date = '2026-03-05';
    component.saveEntry();
    expect(TestBed.inject(TimeService).getEntries()[0].date).toBe('5.3.2026');
  });

  it('should not save without a date', () => {
    component.date = '';
    component.saveEntry();
    expect(TestBed.inject(TimeService).getEntries().length).toBe(0);
  });

  it('should change the date of an existing shift and reset to today', () => {
    const today = component.date;
    const service = TestBed.inject(TimeService);
    component.date = '2026-03-05';
    component.saveEntry();

    component.editEntry(service.getEntries()[0]);
    expect(component.date).toBe('2026-03-05');
    component.date = '2026-03-04';
    component.saveEntry();

    expect(service.getEntries().map((entry) => entry.date)).toEqual(['4.3.2026']);
    expect(component.date).toBe(today);
  });
});
