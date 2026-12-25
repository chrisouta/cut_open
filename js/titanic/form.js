// Hull form and deck heights of RMS Titanic, measured from the plans.
import { clamp, lerp } from '../core.js';
export * from '../core.js';

export const HALF = 134.5;            // half the ship's 269 m length
export const BEAM = 14.1;             // half breadth
export const DRAFT = 10.54;           // waterline above keel

export const Y = {                    // deck floor heights
  keel: 0, tank: 1.7, lorlop: 4.3, orlop: 6.8, G: 9.3, F: 11.8, E: 14.3,
  D: 16.95, C: 19.7, B: 22.4, A: 25.2, boat: 28.0, roof: 30.7
};

// transverse watertight bulkheads A..P, measured from the plans
export const BULK = { A:120.5, B:106.8, C:91.5, D:75.7, E:59.2, F:41.8, G:24.5, H:7.1,
  J:-10.3, K:-24, L:-45, M:-62.4, N:-81.6, O:-100.2, P:-117.9 };

export const FUNNELS = [56, 23, -10, -43];

// ---- hull lines ----
export const stemX = y => 134 + 0.5 * clamp(y / 22, 0, 1) - (y < 3.4 ? (3.4 - y) ** 2 * 0.75 : 0);
export const sternX = y => y < 9.6 ? -121 : -121 - 13.3 * Math.sin(clamp((y - 9.6) / 8.2, 0, 1) * Math.PI / 2);

export function hb(x, y) {            // half breadth of the hull at (x, y)
  y = clamp(y, 0, 22.4);
  const R = 3.1, sec = y < R ? BEAM - R + Math.sqrt(R * R - (R - y) ** 2) : BEAM;
  const t = clamp(y / 22, 0, 1);
  if (x > 30) {
    const u = (x - 30) / (stemX(y) - 30);
    if (u >= 1) return 0;
    return sec * (1 - u ** lerp(1.8, 3.0, t ** 1.2));
  }
  if (x < -35) {
    const u = (-35 - x) / (-35 - sternX(y));
    if (u >= 1) return 0;
    const k = clamp((y - 5) / 12, 0, 1);
    return sec * (1 - u ** lerp(1.7, 5.2, k * k * (3 - 2 * k))) ** lerp(1, 0.62, k);
  }
  return sec;
}

export const form = {
  id: 'titanic', seed: 1912, sheer: [3.4, 1.7, HALF, 2.4], sheerY: [2, 17], hb, hull: [-140, 140, 0, 24, 22.4], lamp: [-140, 140, 0, 32, 8, 2.75, 4],
  // deckhouses are narrower than the decks they stand on
  indoors: 'float z=abs(p.z);return p.y>27.98?step(z,7.6):p.y>25.15?mix(.22,1.,smoothstep(11.,10.2,z)):1.;',
  zone: { top: 27.9, s: 6.2, p: -6.2 }, target: { first: 324, second: 284, third: 709, crew: 891 }   // 2,208 aboard
};
