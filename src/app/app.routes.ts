import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { TimeTracking } from './components/time-tracking/time-tracking';
import { Notes} from './components/notes/notes';
import { TimeOverview } from './components/time-overview/time-overview';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'time-tracking', component: TimeTracking },
  { path: 'notes', component: Notes },
  { path: 'time-overview', component: TimeOverview }
];
