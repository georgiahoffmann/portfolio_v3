import { clock, onTick, onVisibility } from './core/ticker.js';
import { quality, onQualityChange, isTouch } from './core/quality.js';

window.__site = { clock, onTick, onVisibility, quality, onQualityChange, isTouch };

if (import.meta.env.DEV || new URLSearchParams(location.search).has('stats')) {
  import('./core/stats.js');
}
