import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// initialize background animation
import './assets/bg-init';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
