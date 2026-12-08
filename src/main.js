// Ponto de entrada da v3. Etapa 1: só infraestrutura (relógio, qualidade,
// stats). Os scripts legados em public/legacy seguem rodando como antes.
import { clock, onTick, onVisibility } from './core/ticker.js';
import { quality, onQualityChange, isTouch } from './core/quality.js';

window.__site = { clock, onTick, onVisibility, quality, onQualityChange, isTouch };

if (import.meta.env.DEV || new URLSearchParams(location.search).has('stats')) {
  import('./core/stats.js');
}
