import { bootstrapApplication } from '@angular/platform-browser';
import { SsrDemoRoot, ssrDemoConfig } from './app/ssr-demo/ssr-demo-root';

bootstrapApplication(SsrDemoRoot, ssrDemoConfig).catch(console.error);
