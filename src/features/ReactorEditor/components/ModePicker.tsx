import { Badge } from '@/components/moduls/Badge';
import { ChoiceCard } from '@/components/moduls/ChoiceCard';
import {
  OPERATING_MODE_IDS,
  operatingModeLabels,
  reactorModeCompatibility,
  reactorModeNotes,
  reactorTypeLabels,
} from '@/shared/consts/dictionaries';
import { operatingModes, reactorTypes } from '@/shared/consts/env';
import { hrtRangeFor } from '@/shared/helpers/biogas/reactors';
import { formatNumber } from '@/shared/helpers/format';
import type { OperatingModeId, ReactorTypeId } from '@/types';
import { operatingModeBadges, UNHEATED_WARNING } from '../consts/reactorBadges';
import { formatRange } from '../helpers/range';
import styles from './ReactorEditor.module.scss';

type ModePickerProps = {
  idPrefix: string;
  typeId: ReactorTypeId;
  value: OperatingModeId;
  onChange: (modeId: OperatingModeId) => void;
};

/**
 * Вибір режиму роботи: температура, HRT, k. Заблоковані для типу режими — неактивні,
 * режими з ⚠️ — з поясненням (docs/DOMAIN.md, 2.7).
 */
export const ModePicker = ({ idPrefix, typeId, value, onChange }: ModePickerProps) => {
  const titleId = `${idPrefix}-mode-title`;
  const type = reactorTypes[typeId];
  const selected = operatingModes[value];
  const selectedNote = reactorModeNotes[typeId]?.[value];
  const selectedWarn = reactorModeCompatibility[typeId][value] === 'warn';

  return (
    <section className={styles.section}>
      <h3 id={titleId} className={styles.title}>
        Режим роботи
      </h3>
      <div className={styles.cards} role="radiogroup" aria-labelledby={titleId}>
        {OPERATING_MODE_IDS.map((modeId) => {
          const mode = operatingModes[modeId];
          const compatibility = reactorModeCompatibility[typeId][modeId];
          const hrt = hrtRangeFor(type, mode);
          return (
            <ChoiceCard
              key={modeId}
              title={`${operatingModeLabels[modeId]}${compatibility === 'warn' ? ' ⚠️' : ''}`}
              selected={value === modeId}
              disabled={compatibility === 'blocked'}
              onSelect={() => onChange(modeId)}
              badges={operatingModeBadges[modeId].map((badge) => (
                <Badge key={badge.kind} kind={badge.kind} text={badge.text} />
              ))}
            >
              Tᵢ {formatNumber(mode.innerTempC)} °C (
              {formatRange(mode.tempMinC, mode.tempMaxC, '°C')}) · HRT{' '}
              {formatRange(hrt.minDays, hrt.maxDays, 'діб')} · k = {formatNumber(mode.yieldFactor)}{' '}
              · {mode.heated ? 'з обігрівом' : 'без обігріву'}
              {compatibility === 'blocked' && (
                <>
                  <br />
                  Недоступно для типу «{reactorTypeLabels[typeId]}»
                </>
              )}
            </ChoiceCard>
          );
        })}
      </div>
      {(selectedWarn || selectedNote) && (
        <p className={selectedWarn ? styles.warning : styles.hint}>
          {selectedWarn ? '⚠️ ' : ''}
          {selectedNote}
        </p>
      )}
      {!selected.heated && <p className={styles.warning}>⚠️ {UNHEATED_WARNING}</p>}
    </section>
  );
};
