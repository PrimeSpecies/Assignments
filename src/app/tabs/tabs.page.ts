import { Component } from '@angular/core';
import { IonTabButton, IonIcon, IonTabBar, IonTabs, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { bookOutline, downloadOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: true,
  imports: [IonLabel, IonTabs, IonTabBar, IonIcon, IonTabButton]
})
export class TabsPage {
  constructor() {
    addIcons({ bookOutline, downloadOutline });
  }
}

