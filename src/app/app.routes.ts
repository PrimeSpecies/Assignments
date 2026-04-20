import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tabs/ledger',
    pathMatch: 'full',
  },
  {
    path: 'tabs',
    loadComponent: () => import('./tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'ledger',
        loadComponent: () => import('./pages/ledger/ledger.page').then(m => m.LedgerPage)
      },
      {
        path: 'export',
        loadComponent: () => import('./pages/export/export.page').then(m => m.ExportPage)
      },
      {
        // Moved inside tabs so back() returns through the same outlet,
        // which correctly triggers ionViewWillEnter on the ledger page.
        path: 'add-new',
        loadComponent: () => import('./pages/add-new/add-new.page').then((m) => m.AddNewPage),
      },
      {
        path: '',
        redirectTo: 'ledger',
        pathMatch: 'full',
      },
    ],
  },
];