import { Component, OnInit, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TimeService, WorkEntry } from '../../services/time';

@Component({
  selector: 'app-time-tracking',
  imports: [FormsModule],
  templateUrl: './time-tracking.html',
  styleUrl: './time-tracking.scss',
})
export class TimeTracking implements OnInit {
  private readonly timeService = inject(TimeService);

  // 1. EIGENSCHAFTEN (Variablen)
  editingId: number | null = null;

  statusMessage = signal<string | null>(null);
  private messageTimer: ReturnType<typeof setTimeout> | null = null;

  // Format des Datumsfelds: "2026-12-30"
  date = this.todayIso();
  startTime = '06:00';
  endTime = '14:45';
  breakMinutes = 45;
  readonly breakOptions = [0, 15, 30, 45];

  // 2. LIFECYCLE-HOOK (läuft automatisch beim Öffnen der Seite)
  ngOnInit(): void {
    const entryFromOverview = this.timeService.consumeEntryToEdit();
    if (entryFromOverview) {
      this.editEntry(entryFromOverview);
    }
  }

  // Holt sich die Liste immer direkt aus dem zentralen Service
  get entries(): WorkEntry[] {
    return this.timeService.getEntries();
  }

  // Heutiges Datum in lokaler Zeit (toISOString() wäre UTC und nachts evtl. der falsche Tag)
  private todayIso(): string {
    const now = new Date();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }

  // "2026-12-30" -> "30.12.2026" (so werden Schichten gespeichert)
  private toGermanDate(isoDate: string): string {
    const [year, month, day] = isoDate.split('-').map(Number);
    return `${day}.${month}.${year}`;
  }

  // "30.12.2026" -> "2026-12-30" (für das Datumsfeld)
  private toIsoDate(germanDate: string): string {
    const [day, month, year] = germanDate.split('.');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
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

  // 3. METHODEN
  setBreak(minutes: number): void {
    this.breakMinutes = minutes;
  }

  saveEntry(): void {
    if (!this.date) {
      return;
    }
    const date = this.toGermanDate(this.date);

    if (this.editingId !== null) {
      // Bestehende Schicht aktualisieren
      const updatedEntry: WorkEntry = {
        id: this.editingId,
        date,
        startTime: this.startTime,
        endTime: this.endTime,
        breakMinutes: this.breakMinutes,
        netWorkTime: this.netWorkTime,
      };
      this.timeService.updateEntry(updatedEntry);
      this.cancelEdit();
      this.showMessage('Änderung gespeichert!');
      return;
    }

    const newEntry: WorkEntry = {
      id: Date.now(),
      date,
      startTime: this.startTime,
      endTime: this.endTime,
      breakMinutes: this.breakMinutes,
      netWorkTime: this.netWorkTime,
    };

    this.timeService.addEntry(newEntry);
    this.showMessage('Schicht gespeichert!');
  }

  // Schicht zurück in den Rechner laden
  editEntry(entry: WorkEntry): void {
    this.editingId = entry.id;
    this.date = this.toIsoDate(entry.date);
    this.startTime = entry.startTime;
    this.endTime = entry.endTime;
    this.breakMinutes = entry.breakMinutes;

    // Sanft nach oben zum Rechner scrollen (super für Smartphone!)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Bearbeiten abbrechen
  cancelEdit(): void {
    this.editingId = null;
    // Zurück auf heute, damit die nächste Schicht nicht am alten Datum landet
    this.date = this.todayIso();
  }

  deleteEntry(id: number): void {
    // Falls wir genau den Eintrag löschen, der gerade bearbeitet wird:
    if (this.editingId === id) {
      this.cancelEdit();
    }
    this.timeService.deleteEntry(id);
  }

  private showMessage(text: string): void {
    this.statusMessage.set(text);

    // Haptisches Feedback auf Android-Smartphones
    if ('vibrate' in navigator) {
      navigator.vibrate(40);
    }

    if (this.messageTimer) {
      clearTimeout(this.messageTimer);
    }

    this.messageTimer = setTimeout(() => {
      this.statusMessage.set(null);
    }, 2000); // 2 Sekunden sind beim Morphing-Button ideal!
  }
}
