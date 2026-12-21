import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TimeService, WorkEntry } from '../../services/time';


@Component({
  selector: 'app-time-tracking',
  imports: [FormsModule],
  templateUrl: './time-tracking.html',
  styleUrl: './time-tracking.scss',
})
export class TimeTracking {
  private readonly timeService = inject(TimeService);

  startTime = '06:00';
  endTime = '14:45';
  breakMinutes = 45;
  readonly breakOptions = [0, 15, 30, 45];

  // Holt sich die Liste immer direkt aus dem zentralen Service
  get entries(): WorkEntry[] {
    return this.timeService.getEntries();
  }

  private toMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  get netWorkTime(): string {
    if (!this.startTime || !this.endTime) {
      return '0:00 h';
    }

    const start = this.toMinutes(this.startTime);
    let end = this.toMinutes(this.endTime);

    if (end < start) {
      end += 24 * 60;
    }

    const netMinutes = Math.max(0, end - start - this.breakMinutes);
    const hours = Math.floor(netMinutes / 60);
    const minutes = netMinutes % 60;

    return `${hours}:${minutes.toString().padStart(2, '0')} h`;
  }

  setBreak(minutes: number): void {
    this.breakMinutes = minutes;
  }

  saveEntry(): void {
    const today = new Date().toLocaleDateString('de-DE');

    const newEntry: WorkEntry = {
      id: Date.now(),
      date: today,
      startTime: this.startTime,
      endTime: this.endTime,
      breakMinutes: this.breakMinutes,
      netWorkTime: this.netWorkTime,
    };

    this.timeService.addEntry(newEntry);
  }

  deleteEntry(id: number): void {
    this.timeService.deleteEntry(id);
  }
}
