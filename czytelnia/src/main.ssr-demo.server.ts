import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication, type BootstrapContext } from '@angular/platform-browser';
import { provideServerRendering, RenderMode, withRoutes, type ServerRoute } from '@angular/ssr';
import { SsrDemoRoot, ssrDemoConfig } from './app/ssr-demo/ssr-demo-root';

const serverRoutes: ServerRoute[] = [
  { path: 'books/:id', renderMode: RenderMode.Server },
  { path: 'about', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];

const config = mergeApplicationConfig(ssrDemoConfig, {
  providers: [provideServerRendering(withRoutes(serverRoutes))],
});

export default (context: BootstrapContext) => bootstrapApplication(SsrDemoRoot, config, context);
