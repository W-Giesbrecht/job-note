import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TimeOverview } from './time-overview';
import { TimeService } from '../../services/time';

describe('TimeOverview', () => {
  let component: TimeOverview;
  let fixture: ComponentFixture<TimeOverview>;

  beforeEach(async () => {
    localStorage.clear();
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

  it('should list the shifts of the month with the earliest day first', () => {
    const service = TestBed.inject(TimeService);
    ['9.3.2026', '10.3.2026', '2.3.2026', '1.4.2026'].forEach((date, id) =>
      service.addEntry({
        id,
        date,
        startTime: '06:00',
        endTime: '14:45',
        breakMinutes: 45,
        netWorkTime: '8:00 h',
      }),
    );
    component.selectedMonth = 2;
    component.selectedYear = 2026;
    expect(component.filteredEntries.map((entry) => entry.date)).toEqual([
      '2.3.2026',
      '9.3.2026',
      '10.3.2026',
    ]);
  });

  it('should sort shifts on the same day by start time', () => {
    const service = TestBed.inject(TimeService);
    ['06:00', '18:00', '12:00'].forEach((startTime, id) =>
      service.addEntry({
        id,
        date: '9.3.2026',
        startTime,
        endTime: '20:00',
        breakMinutes: 0,
        netWorkTime: '2:00 h',
      }),
    );
    component.selectedMonth = 2;
    component.selectedYear = 2026;
    expect(component.filteredEntries.map((entry) => entry.startTime)).toEqual([
      '06:00',
      '12:00',
      '18:00',
    ]);
  });

  describe('delete confirmation', () => {
    let service: TimeService;
    const click = (selector: string) => {
      fixture.nativeElement.querySelector(selector).click();
      fixture.detectChanges();
    };
    const savedIds = () => service.getEntries().map((entry) => entry.id);

    beforeEach(() => {
      // jsdom kennt showModal() und close() nicht
      const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
      dialog.showModal = () => dialog.setAttribute('open', '');
      dialog.close = () => {
        dialog.removeAttribute('open');
        dialog.dispatchEvent(new Event('close'));
      };

      service = TestBed.inject(TimeService);
      [1, 2].forEach((id) =>
        service.addEntry({
          id,
          date: `${id}.3.2026`,
          startTime: '06:00',
          endTime: '14:45',
          breakMinutes: 45,
          netWorkTime: '8:00 h',
        }),
      );
      component.selectedMonth = 1;
      component.selectedYear = 2026;
      click('[aria-label="Nächster Monat"]'); // Februar -> März, zeichnet die Liste neu
      click('.delete-btn'); // oberste Schicht: 1.3.2026
    });

    it('should ask first and not delete yet', () => {
      expect(fixture.nativeElement.querySelector('.dialog-entry').textContent).toContain(
        '1.3.2026',
      );
      expect(savedIds()).toEqual([2, 1]);
    });

    it('should keep the shift on cancel', () => {
      click('.dialog-cancel');
      expect(savedIds()).toEqual([2, 1]);
      expect(component.entryToDelete()).toBeNull();
    });

    it('should delete only the chosen shift on OK', () => {
      click('.dialog-ok');
      expect(savedIds()).toEqual([2]);
      expect(component.entryToDelete()).toBeNull();
    });
  });
});
