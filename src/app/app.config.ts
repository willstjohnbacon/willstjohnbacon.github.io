import {
    ApplicationConfig,
    provideBrowserGlobalErrorListeners,
} from '@angular/core';

/**
 * Zoneless. Nothing here polls for changes: the audio engine, the scroll
 * rail and the canvas all push state through signals, and the animation
 * loops deliberately sit outside change detection entirely.
 */
export const appConfig: ApplicationConfig = {
    providers: [provideBrowserGlobalErrorListeners()],
};
