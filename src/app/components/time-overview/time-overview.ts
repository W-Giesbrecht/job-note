import { Component, inject } from '@angular/core';
import { TimeService, WorkEntry } from '../../services/time';
import { Router } from '@angular/router';

@Component({
  imports: [],
  selector: 'app-time-overview',
  styleUrl: './time-overview.scss',
  templateUrl: './time-overview.html',
})
export class TimeOverview {
  private readonly timeService = inject(TimeService);
  private readonly router = inject(Router);

  editEntry(entry: WorkEntry): void {
    this.timeService.setEntryToEdit(entry);
    this.router.navigate(['/time-tracking']);
  }

  private readonly now = new Date();
  selectedMonth = this.now.getMonth();
  selectedYear = this.now.getFullYear();

  readonly monthNames = [
    'Januar',
    'Februar',
    'März',
    'April',
    'Mai',
    'Juni',
    'Juli',
    'August',
    'September',
    'Oktober',
    'November',
    'Dezember',
  ];

  get currentMonthName(): string {
    return `${this.monthNames[this.selectedMonth]} ${this.selectedYear}`;
  }

  // Einen Monat zurück
  previousMonth(): void {
    if (this.selectedMonth === 0) {
      this.selectedMonth = 11;
      this.selectedYear--;
    } else {
      this.selectedMonth--;
    }
  }

  // Einen Monat vor
  nextMonth(): void {
    if (this.selectedMonth === 11) {
      this.selectedMonth = 0;
      this.selectedYear++;
    } else {
      this.selectedMonth++;
    }
  }

  // Filtert alle Schichten für den gewählten Monat & das Jahr, frühester Tag zuerst
  // Erwartetes Datumsformat aus toLocaleDateString('de-DE'): "21.12.2026"
  get filteredEntries(): WorkEntry[] {
    return this.timeService
      .getEntries()
      .filter((entry) => {
        const parts = entry.date.split('.');
        if (parts.length !== 3) return false;

        const entryMonth = Number(parts[1]) - 1; // -1, weil JS-Monate bei 0 starten
        const entryYear = Number(parts[2]);

        return entryMonth === this.selectedMonth && entryYear === this.selectedYear;
      })
      .sort(
        (a, b) =>
          // Gleicher Monat, also reicht der Tag. Am selben Tag entscheidet die Startzeit.
          parseInt(a.date, 10) - parseInt(b.date, 10) || a.startTime.localeCompare(b.startTime),
      );
  }

  // Rechnet alle Netto-Stunden im ausgewählten Monat zusammen
  get totalMonthTime(): string {
    let totalMinutes = 0;

    for (const entry of this.filteredEntries) {
      // Aus "8:00 h" machen wir wieder [8, 0]
      const cleanTime = entry.netWorkTime.replace(' h', '').trim();
      const [hours, minutes] = cleanTime.split(':').map(Number);
      totalMinutes += hours * 60 + minutes;
    }

    const totalHours = Math.floor(totalMinutes / 60);
    const restMinutes = totalMinutes % 60;

    return `${totalHours}:${restMinutes.toString().padStart(2, '0')} h`;
  }

  deleteEntry(id: number): void {
    this.timeService.deleteEntry(id);
  }
}
