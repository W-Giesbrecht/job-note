import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { TimeTracking } from './components/time-tracking/time-tracking';
import { Notes} from './components/notes/notes';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'time-tracking', component: TimeTracking },
  { path: 'notes', component: Notes }
];
