import { useId, useMemo, useState } from 'react';
import { Badge } from '@/components/moduls/Badge';
import { FormulaView } from '@/components/moduls/FormulaView';
import { Icon } from '@/components/ui/Icon';
import { formatEnergy, formatPercent, formatPowerW } from '@/shared/helpers/format';
import {
  selectEnergyFormula,
  selectFormulaReactor,
  selectHeatFormulaConstants,
  selectLastChangedKindId,
  useAppSelector,
} from '@/store';
import {
  fullEnergyTex,
  heatingEnergyTex,
  heatLossTex,
  netEnergyTex,
  producedEnergyTex,
  selfSufficiencyTex,
} from '../helpers/buildTex';
import styles from './FormulaPanel.module.scss';

/** Формули з підставленими числами (KaTeX), оновлюються наживо (REQUIREMENTS 1.2). */
export const FormulaPanel = () => {
  const formula = useAppSelector(selectEnergyFormula);
  const activeKindId = useAppSelector(selectLastChangedKindId);
  const reactor = useAppSelector(selectFormulaReactor);
  const heatConsts = useAppSelector(selectHeatFormulaConstants);
  const [heatOpen, setHeatOpen] = useState(false);
  const heatPanelId = useId();
  const { totals, period } = formula;

  const fullTex = useMemo(
    () =>
      fullEnergyTex(
        formula.terms,
        activeKindId,
        formula.methaneEnergyKWhPerM3,
        formula.efficiency,
        totals.fullElectricityKWhPerYear,
      ),
    [formula, activeKindId, totals.fullElectricityKWhPerYear],
  );
  const producedTex = useMemo(() => producedEnergyTex(totals, period), [totals, period]);
  const netTex = useMemo(() => netEnergyTex(totals, period), [totals, period]);
  const kTex = useMemo(() => selfSufficiencyTex(totals), [totals]);
  const heatTex = useMemo(
    () => (reactor ? heatLossTex(reactor, heatConsts.heat) : null),
    [reactor, heatConsts.heat],
  );
  const heatingTex = useMemo(
    () =>
      reactor
        ? heatingEnergyTex(reactor, heatConsts.hoursInDay, heatConsts.winterDays, heatConsts.period)
        : null,
    [reactor, heatConsts],
  );

  return (
    <section className={styles.panel} aria-labelledby="formula-title">
      <div className={styles.head}>
        <h2 id="formula-title" className={styles.title}>
          Формула
        </h2>
        <span className={styles.badges}>
          <Badge kind="article" text="F1–F4 [A]" />
          <Badge kind="article" text="H1–H3 [T]" />
        </span>
      </div>

      <FormulaView
        tex={fullTex}
        ariaLabel={`Повна електроенергія з усього гною за рік: ${formatEnergy(totals.fullElectricityKWhPerYear, 'year')}`}
      />
      <FormulaView
        tex={producedTex}
        ariaLabel={`Вироблено з переробленого гною: ${formatEnergy(totals.producedKWh, period)}`}
      />
      <FormulaView
        tex={netTex}
        ariaLabel={`Нетто-енергія: ${formatEnergy(totals.netKWh, period)}`}
      />
      <FormulaView
        tex={kTex}
        ariaLabel={`Самозабезпечення K: ${formatPercent(totals.selfSufficiencyPercent)}`}
      />

      {reactor && heatTex && heatingTex && (
        <div className={styles.heat}>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={heatOpen}
            aria-controls={heatPanelId}
            onClick={() => setHeatOpen((v) => !v)}
          >
            <Icon name="flame" size="sm" />
            Формула обігріву Q = U·A·(Tᵢ − Tₑ) — {reactor.name}
            <span className={`${styles.chevron} ${heatOpen ? styles.open : ''}`}>
              <Icon name="chevronDown" size="sm" />
            </span>
          </button>
          <div id={heatPanelId} hidden={!heatOpen} className={styles.heatBody}>
            {reactor.heated ? (
              <>
                <FormulaView
                  tex={heatTex}
                  ariaLabel={`Тепловтрати реактора ${reactor.name}: ${formatPowerW(reactor.winterHeatLoss.totalW)}`}
                />
                <FormulaView
                  tex={heatingTex}
                  ariaLabel={`Енергія на обігрів за період: ${formatEnergy(reactor.heatingKWh, period)}`}
                />
                {!formula.heatingActive && (
                  <p className={styles.note}>
                    У вибраному сезоні обігрів не рахуємо (зимових діб — 0): спрощення моделі.
                  </p>
                )}
              </>
            ) : (
              <p className={styles.note}>
                Реактор без обігріву: Q = 0, E<sub>обігр</sub> = 0.
              </p>
            )}
            <p className={styles.note}>
              Показано реактор, відкритий у редакторі (або перший з обігрівом).
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
