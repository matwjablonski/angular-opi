import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { DemoRoot } from './app/demos/demo-root';

bootstrapApplication(DemoRoot, { providers: [provideHttpClient()] })
  .catch((error: unknown) => console.error(error));
