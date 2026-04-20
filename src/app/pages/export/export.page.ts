import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar,
  IonButton, IonIcon, IonCard, IonCardHeader,
  IonCardTitle, IonCardSubtitle, IonCardContent,
  IonList, IonItem, IonLabel, IonNote,
  IonSpinner, IonDatetime, IonDatetimeButton,
  IonModal, IonButtons, IonText,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { downloadOutline, documentTextOutline, calendarOutline, refreshOutline } from 'ionicons/icons';
import { DbService } from 'src/app/services/db';

@Component({
  selector: 'app-export',
  templateUrl: './export.page.html',
  styleUrls: ['./export.page.scss'],
  standalone: true,
  imports: [
    IonText, IonButtons, IonModal, IonDatetimeButton, IonDatetime,
    IonNote, IonLabel, IonItem, IonList,
    IonCardContent, IonCardSubtitle, IonCardTitle,
    IonCardHeader, IonCard, IonIcon, IonButton,
    IonSpinner, IonContent, IonHeader, IonTitle,
    IonToolbar, CommonModule, FormsModule, CurrencyPipe, DatePipe
  ]
})
export class ExportPage implements OnInit {
  // All entries (used for full-range summary card)
  allItems: any[] = [];

  // Filtered entries shown in preview and exported
  filteredItems: any[] = [];

  isLoading: boolean = true;
  isExporting: boolean = false;

  // Date range — default to current month
  startDate: string = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  endDate: string = new Date().toISOString();

  // Computed from filteredItems
  totalIncome: number = 0;
  totalExpenses: number = 0;
  netBalance: number = 0;

  // Computed from allItems
  allTimeIncome: number = 0;
  allTimeExpenses: number = 0;
  allTimeNet: number = 0;

  constructor(
    private db: DbService,
    private toastCtrl: ToastController
  ) {
    addIcons({ downloadOutline, documentTextOutline, calendarOutline, refreshOutline });
  }

  ngOnInit() {}

  async ionViewWillEnter() {
    this.isLoading = true;
    await this.loadAllData();
    await this.applyDateFilter();
  }

  async loadAllData() {
    try {
      this.allItems = await this.db.getEntries();
      this.allTimeIncome = this.allItems.filter(i => i.type === 'income').reduce((s, i) => s + Number(i.amount), 0);
      this.allTimeExpenses = this.allItems.filter(i => i.type === 'expense').reduce((s, i) => s + Number(i.amount), 0);
      this.allTimeNet = this.allTimeIncome - this.allTimeExpenses;
    } catch (e) {
      console.error('loadAllData failure:', e);
    }
  }

  async applyDateFilter() {
    this.isLoading = true;
    try {
      const start = this.startDate.split('T')[0];
      const end = this.endDate.split('T')[0];
      this.filteredItems = await this.db.getEntriesByDateRange(start, end);
      this.recalculate();
    } catch (e) {
      console.error('applyDateFilter failure:', e);
    } finally {
      this.isLoading = false;
    }
  }

  recalculate() {
    this.totalIncome = this.filteredItems.filter(i => i.type === 'income').reduce((s, i) => s + Number(i.amount), 0);
    this.totalExpenses = this.filteredItems.filter(i => i.type === 'expense').reduce((s, i) => s + Number(i.amount), 0);
    this.netBalance = this.totalIncome - this.totalExpenses;
  }

  async exportCSV() {
    if (this.filteredItems.length === 0) {
      await this.showToast('No entries found in selected date range.', 'warning');
      return;
    }

    this.isExporting = true;

    try {
      const start = new Date(this.startDate).toLocaleDateString();
      const end = new Date(this.endDate).toLocaleDateString();

      const headers = ['ID', 'Date', 'Type', 'Category', 'Amount (USD)'];
      const rows = this.filteredItems.map(item => [
        item.id,
        item.date ? new Date(item.date).toLocaleDateString() : '',
        item.type,
        item.category,
        Number(item.amount).toFixed(2)
      ]);

      const summary = [
        [],
        ['Report Period', `${start} to ${end}`, '', '', ''],
        ['', '', '', 'Total Income', this.totalIncome.toFixed(2)],
        ['', '', '', 'Total Expenses', this.totalExpenses.toFixed(2)],
        ['', '', '', 'Net Balance', this.netBalance.toFixed(2)],
      ];

      const csvContent = [headers, ...rows, ...summary]
        .map(row => row.map((cell: any) => `"${cell}"`).join(','))
        .join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const startSlug = this.startDate.split('T')[0];
      const endSlug = this.endDate.split('T')[0];
      const fileName = `ledger_${startSlug}_to_${endSlug}.csv`;

      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);

      await this.showToast(`Exported ${this.filteredItems.length} entries.`, 'success');
    } catch (e) {
      console.error('CSV export failure:', e);
      await this.showToast('Export failed. Please try again.', 'danger');
    } finally {
      this.isExporting = false;
    }
  }

  private async showToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastCtrl.create({ message, duration: 3000, color, position: 'bottom' });
    await toast.present();
  }
}

