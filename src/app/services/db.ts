import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';

const DB_KEY = 'architectural_ledger_entries';
const DB_NAME = 'architectural_ledger';

export interface LedgerEntry {
  id: number;
  amount: number;
  category: string;
  date: string;
  type: 'income' | 'expense';
}

@Injectable({
  providedIn: 'root'
})
export class DbService {

  // ─── Native SQLite (Android / iOS) ───────────────────────────────────────
  private sqliteAvailable = false;
  private db: any = null;

  constructor() {
    this.init();
  }

  private async init(): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      try {
        const { CapacitorSQLite, SQLiteConnection } = await import('@capacitor-community/sqlite');
        const sqlite = new SQLiteConnection(CapacitorSQLite);
        this.db = await sqlite.createConnection(DB_NAME, false, 'no-encryption', 1, false);
        await this.db.open();
        await this.db.execute(`
          CREATE TABLE IF NOT EXISTS ledger (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            amount REAL NOT NULL,
            category TEXT NOT NULL,
            date TEXT NOT NULL,
            type TEXT NOT NULL
          );
        `);
        this.sqliteAvailable = true;
        console.log('Native SQLite: Online');
      } catch (e) {
        console.error('Native SQLite init failed:', e);
      }
    } else {
      // Web: use localStorage — no WASM, no Stencil, works everywhere
      console.log('Web Storage: Online');
    }
  }

  // ─── localStorage helpers ─────────────────────────────────────────────────
  private loadFromStorage(): LedgerEntry[] {
    try {
      const raw = localStorage.getItem(DB_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(entries: LedgerEntry[]): void {
    localStorage.setItem(DB_KEY, JSON.stringify(entries));
  }

  private nextId(entries: LedgerEntry[]): number {
    return entries.length === 0 ? 1 : Math.max(...entries.map(e => e.id)) + 1;
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  async getEntries(): Promise<LedgerEntry[]> {
    if (this.sqliteAvailable && this.db) {
      const result = await this.db.query('SELECT * FROM ledger ORDER BY date DESC');
      return result.values ?? [];
    }
    // Web fallback
    const entries = this.loadFromStorage();
    return entries.sort((a, b) => b.date.localeCompare(a.date));
  }

  async getEntriesByDateRange(startDate: string, endDate: string): Promise<LedgerEntry[]> {
    if (this.sqliteAvailable && this.db) {
      const result = await this.db.query(
        'SELECT * FROM ledger WHERE date >= ? AND date <= ? ORDER BY date DESC',
        [startDate, endDate + 'T23:59:59.999Z']
      );
      return result.values ?? [];
    }
    // Web fallback
    const entries = this.loadFromStorage();
    return entries
      .filter(e => e.date >= startDate && e.date <= endDate + 'T23:59:59.999Z')
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  async addEntry(amount: number, category: string, date: string, type: string): Promise<void> {
    if (this.sqliteAvailable && this.db) {
      await this.db.run(
        'INSERT INTO ledger (amount, category, date, type) VALUES (?, ?, ?, ?)',
        [amount, category, date, type]
      );
      return;
    }
    // Web fallback
    const entries = this.loadFromStorage();
    entries.push({
      id: this.nextId(entries),
      amount,
      category,
      date,
      type: type as 'income' | 'expense'
    });
    this.saveToStorage(entries);
    console.log('Entry saved to localStorage');
  }
}
