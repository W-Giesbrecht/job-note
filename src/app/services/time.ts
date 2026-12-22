import { Injectable } from '@angular/core';

export interface WorkEntry {
  id: number;
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  netWorkTime: string;
}

@Injectable({
  providedIn: 'root', // Macht den Service in der gesamten App verfügbar (nur 1 zentraler Schrank!)
})
export class TimeService {
  private readonly storageKey = 'jobnote_work_entries';
  private entries: WorkEntry[] = [];

  private entryToEdit: WorkEntry | null = null;

  setEntryToEdit(entry: WorkEntry): void {
    this.entryToEdit = entry;
  }

  consumeEntryToEdit(): WorkEntry | null {
    const entry = this.entryToEdit;
    this.entryToEdit = null; // Direkt wieder leeren, damit es nur 1x geladen wird
    return entry;
  }

  constructor() {
    this.loadEntries();
  }

  // Alle gespeicherten Schichten abrufen
  getEntries(): WorkEntry[] {
    return this.entries;
  }

  // Neue Schicht hinzufügen und sofort sichern
  addEntry(entry: WorkEntry): void {
    this.entries.unshift(entry);
    this.saveToStorage();
  }

  // Schicht anhand der ID löschen und sofort sichern
  deleteEntry(id: number): void {
    this.entries = this.entries.filter((entry) => entry.id !== id);
    this.saveToStorage();
  }

  updateEntry(updatedEntry: WorkEntry): void {
    this.entries = this.entries.map((entry) =>
      entry.id === updatedEntry.id ? updatedEntry : entry
    );
    this.saveToStorage();
  }

  // In den Browser-Speicher schreiben (Array -> JSON-Text)
  private saveToStorage(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.entries));
  }

  // Aus dem Browser-Speicher laden (JSON-Text -> Array)
  private loadEntries(): void {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      this.entries = JSON.parse(saved);
    }
  }
}