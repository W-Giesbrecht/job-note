import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-time-tracking',
  styleUrl: './time-tracking.scss',
  templateUrl: './time-tracking.html',
})

export class TimeTracking {
  startTime = '06:00';
  endTime = '14:45';
  breakMinutes = 45;
  readonly breakOptions = [0, 15, 30, 45];

  private toMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  get netWorkTime(): string {
    const start = this.toMinutes(this.startTime);
    let end = this.toMinutes(this.endTime);

    if (end < start) {
      end += 24 * 60; // Adjust for next day
    }

    const netMinutes = Math.max(0, end - start - this.breakMinutes);
    const hours = Math.floor(netMinutes / 60);
    const minutes = netMinutes % 60;

    return `${hours}:${minutes.toString().padStart(2, '0')} h`;
  }

  setBreak(minutes: number): void {
    this.breakMinutes = minutes;
  }

}
