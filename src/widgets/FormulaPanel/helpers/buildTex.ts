import type { ReactorResult, SystemTotals } from '@/shared/helpers/biogas/system';
import { seasonLabels } from '@/shared/consts/dictionaries';
import { formatNumber, periodSuffix } from '@/shared/helpers/format';
import { numberToTex, texText } from '@/shared/helpers/tex';
import type { AnimalKindId, HeatConstants, Period } from '@/types';

// Побудова TeX-рядків формул з підставленими числами (лише форматування, без обчислень).

/** Скільки знаків показувати для параметрів (m = 0,0235 тощо) */
const PARAM_DIGITS = 4;
/** Скільки доданків уміщається в один рядок формули */
const TERMS_PER_LINE = 2;

const n = (value: number | null, digits?: number): string =>
  numberToTex(formatNumber(value, digits).replace('−', '-'));
const param = (value: number): string => n(value, PARAM_DIGITS);
const sub = (text: string): string => `_{${texText(text)}}`;
const unit = (text: string): string => `\\;${texText(text)}`;
const energyUnit = (period: Period): string => unit(`кВт·год${periodSuffix[period]}`);
const result = (tex: string): string => `\\htmlClass{result}{${tex}}`;

/** Розбиває доданки на рядки для середовища aligned. */
const chunkLines = (terms: readonly string[]): string[] => {
  const lines: string[] = [];
  for (let i = 0; i < terms.length; i += TERMS_PER_LINE) {
    lines.push(terms.slice(i, i + TERMS_PER_LINE).join(' + '));
  }
  return lines;
};

const aligned = (lines: readonly string[]): string =>
  `\\begin{aligned}${lines.join(' \\\\ ')}\\end{aligned}`;

export type EnergyTermTex = {
  kindId: AnimalKindId;
  count: number;
  manureTPerYear: number;
  biogasM3PerT: number;
  methaneShare: number;
};

/** F4: E_повн = (Σ N·m·Y·φ) · q · η */
export const fullEnergyTex = (
  terms: readonly EnergyTermTex[],
  activeKindId: AnimalKindId | null,
  q: number,
  eta: number,
  fullKWhPerYear: number,
): string => {
  const termTex = terms.map((t) => {
    const body = `${n(t.count, 0)} \\cdot ${param(t.manureTPerYear)} \\cdot ${param(t.biogasM3PerT)} \\cdot ${param(t.methaneShare)}`;
    return `\\htmlClass{${t.kindId === activeKindId ? 'termActive' : 'term'}}{${body}}`;
  });
  const sumLines = termTex.length === 0 ? ['0'] : chunkLines(termTex);
  const numeric = sumLines.map((line, index) => {
    const open = index === 0 ? '&= (' : '&\\quad + ';
    const close = index === sumLines.length - 1 ? `) \\cdot ${param(q)} \\cdot ${param(eta)}` : '';
    return `${open}${line}${close}`;
  });
  return aligned([
    `E${sub('повн')} &= \\Big(\\sum N_i m_i Y_i \\varphi_i\\Big) \\cdot q \\cdot \\eta`,
    ...numeric,
    `&= ${result(n(fullKWhPerYear))}${energyUnit('year')}`,
  ]);
};

/** R12: E = Σ M_оброб,r · e_сум · k_r */
export const producedEnergyTex = (
  totals: SystemTotals,
  reactors: readonly Pick<ReactorResult, 'processedT' | 'yieldFactor'>[],
  period: Period,
): string => {
  const terms = reactors.map(
    (r) => `${n(r.processedT)} \\cdot ${n(totals.mixKWhPerT)} \\cdot ${param(r.yieldFactor)}`,
  );
  const lines = terms.length === 0 ? ['0'] : chunkLines(terms);
  return aligned([
    `E &= \\sum_r M${sub('оброб,r')} \\cdot e${sub('сум')} \\cdot k_r`,
    ...lines.map((line, index) => `${index === 0 ? '&= ' : '&\\quad + '}${line}`),
    `&= ${result(n(totals.producedKWh))}${energyUnit(period)}`,
  ]);
};

/** N1: E_нетто = E − E_обігр */
export const netEnergyTex = (totals: SystemTotals, period: Period): string =>
  `E${sub('нетто')} = E - E${sub('обігр')} = ${n(totals.producedKWh)} - ${n(totals.heatingKWh)} = ` +
  `${result(n(totals.netKWh))}${energyUnit(period)}`;

/** N2: K = E_нетто / E_потр · 100 % */
export const selfSufficiencyTex = (totals: SystemTotals): string => {
  const k =
    totals.selfSufficiencyPercent === null
      ? texText('—')
      : `${n(totals.selfSufficiencyPercent, 0)}\\,\\%`;
  const note = totals.netKWh < 0 ? `\\quad ${texText('(E нетто < 0 → K = 0)')}` : '';
  return (
    `K = \\frac{E${sub('нетто')}}{E${sub('потр')}} \\cdot 100\\,\\% = ` +
    `\\frac{${n(totals.netKWh)}}{${n(totals.demandKWh)}} \\cdot 100\\,\\% = ${result(k)}${note}`
  );
};

/** H1: Q = Σ U·A·ΔT для вибраного реактора (Tᵢ режиму, Tₑ сезону; Tᵢ ≤ Tₑ → 0) */
export const heatLossTex = (reactor: ReactorResult, heat: HeatConstants): string => {
  const { geometry: g, heatLoss: q } = reactor;
  const ti = n(reactor.innerTempC);
  const te = heat.outdoorTempC[reactor.heatLossSeason];
  const air = reactor.innerTempC > te ? `(${ti} - (${n(te)}))` : '0';
  const ground = `(${ti} - ${n(heat.groundTempC)})`;
  return aligned([
    `Q &= U${sub('накр')} A${sub('накр')} (T_i - T_e) + U${sub('ст,пов')} A${sub('ст,пов')} (T_i - T_e)`,
    `&\\quad + U${sub('ст,ґр')} A${sub('ст,ґр')} (T_i - T${sub('ґр')}) + U${sub('дно')} A${sub('дно')} (T_i - T${sub('ґр')})`,
    `&= ${param(heat.uCover)} \\cdot ${n(g.coverAreaM2)} \\cdot ${air} + ${param(heat.uWallAir)} \\cdot ${n(g.wallAirAreaM2)} \\cdot ${air}`,
    `&\\quad + ${param(heat.uWallGround)} \\cdot ${n(g.wallGroundAreaM2)} \\cdot ${ground} + ${param(heat.uFloor)} \\cdot ${n(g.floorAreaM2)} \\cdot ${ground}`,
    `&= ${result(n(q.totalW))}${unit('Вт')}`,
  ]);
};

/** H3: E_обігр = Σ_s Q_s / 1000 · год · доби сезону s */
export const heatingEnergyTex = (
  reactor: ReactorResult,
  hoursInDay: number,
  period: Period,
): string => {
  const terms = reactor.heatingTerms.map(
    (t) =>
      `\\frac{${n(t.heatLossW)}}{1000} \\cdot ${n(hoursInDay, 0)} \\cdot ${n(t.days)}${unit(`діб (${seasonLabels[t.season].toLowerCase()})`)}`,
  );
  return aligned([
    `E${sub('обігр')} &= \\sum_s \\frac{Q_s}{1000} \\cdot ${n(hoursInDay, 0)} \\cdot d_s`,
    ...chunkLines(terms).map((line, index) => `${index === 0 ? '&= ' : '&\\quad + '}${line}`),
    `&= ${result(n(reactor.heatingKWh))}${energyUnit(period)}`,
  ]);
};
