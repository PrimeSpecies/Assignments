import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, IonCardSubtitle, 
  IonCardHeader, IonCard, IonCardTitle, IonCardContent, IonIcon, 
  IonFabButton, IonFab, IonRouterLink, IonNote, IonItem, 
  IonLabel, IonList, IonSkeletonText 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, archiveOutline } from 'ionicons/icons';
import { RouterLink } from "@angular/router";

import { DbService } from 'src/app/services/db';

@Component({
  selector: 'app-ledger',
  templateUrl: './ledger.page.html',
  styleUrls: ['./ledger.page.scss'],
  standalone: true,
  imports: [
    IonList, IonLabel, IonItem, IonNote, IonFab, IonFabButton, 
    IonIcon, IonCardContent, IonCardTitle, IonCard, IonCardHeader, 
    IonCardSubtitle, IonContent, IonHeader, IonTitle, IonToolbar, 
     CommonModule, FormsModule, IonRouterLink, RouterLink
  ]
})
export class LedgerPage implements OnInit {
  ledgerItems: any[] = [];
  totalValue: number = 0;
  isLoading: boolean = true;

  constructor(private db: DbService) {
    addIcons({ archiveOutline, add });
  }

  ngOnInit() {}

  // This lifecycle hook is critical: it runs every time the page comes into view
  async ionViewWillEnter() {
    this.isLoading = true;
    console.log("Ledger Page: Syncing with Database...");
    await this.loadData();
  }

  async loadData() {
    try {
      // 1. Fetch items from SQLite
      this.ledgerItems = await this.db.getEntries();

      // 2. Calculate Balance (System Integrity Check)
      this.totalValue = this.ledgerItems.reduce((sum, item) => {
        const amt = Number(item.amount);
        return item.type === 'income' ? sum + amt : sum - amt;
      }, 0);

      this.isLoading = false;
      console.log(`Data Loaded. Current Balance: ${this.totalValue}`);
    } catch (error) {
      console.error("Ledger Load Failure:", error);
      this.isLoading = false;
    }
  }
}