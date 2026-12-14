import { Routes } from '@angular/router';

export const HOME_ROUTES: Routes = [
  {
    path: '',
    title: 'Angular Zürich Meetups – Meet. Learn. Ship Angular.',
    loadComponent: () => import('./home.component').then((m) => m.HomeComponent),
  },
];
