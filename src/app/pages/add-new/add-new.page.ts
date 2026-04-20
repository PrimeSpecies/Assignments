import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonSelectOption,
  IonButtons, IonSelect, IonBackButton, IonInput, IonList,
  IonLabel, IonItem, IonDatetime, IonButton, IonIcon,
  NavController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { saveOutline, add } from 'ionicons/icons';
import { DbService } from 'src/app/services/db';

@Component({
  selector: 'app-add-new',
  templateUrl: './add-new.page.html',
  styleUrls: ['./add-new.page.scss'],
  standalone: true,
  imports: [
    IonIcon, IonButton, IonDatetime, IonItem, IonLabel,
    IonSelect, IonList, IonSelectOption, IonInput,
    IonBackButton, IonButtons, IonContent, IonHeader,
    IonTitle, IonToolbar, CommonModule, FormsModule
  ]
})
export class AddNewPage implements OnInit {
  amount: number | null = null;
  category: string = '';
  type: 'income' | 'expense' = 'expense';
  dateString: string = new Date().toISOString();

  constructor(
    private db: DbService,
    private navCtrl: NavController,
    private toastCtrl: ToastController
  ) {
    addIcons({ saveOutline, add });
  }

  ngOnInit() { }

  async handleSave() {
    if (!this.amount || this.amount <= 0) {
      await this.showToast('Please enter a valid amount greater than 0.', 'warning');
      return;
    }

    if (!this.category.trim()) {
      await this.showToast('Please select a category.', 'warning');
      return;
    }

    try {
      await this.db.addEntry(
        Number(this.amount),
        this.category,
        this.dateString,
        this.type
      );

      await this.showToast('Transaction saved!', 'success');

      // Navigate back — ionViewWillEnter on LedgerPage will fire
      // and reload the list because add-new is now in the same outlet.
      this.navCtrl.back();

    } catch (error) {
      console.error('Database Write Error:', error);
      await this.showToast('Save failed. Please try again.', 'danger');
    }
  }

  private async showToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2500,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}