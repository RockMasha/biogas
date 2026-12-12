import { Badge } from '@/components/moduls/Badge';
import { ChoiceCard } from '@/components/moduls/ChoiceCard';
import {
  OPERATING_MODE_IDS,
  operatingModeShortLabels,
  REACTOR_TYPE_IDS,
  reactorModeCompatibility,
  reactorTypeLabels,
} from '@/shared/consts/dictionaries';
import { reactorTypes } from '@/shared/consts/env';
import type { ReactorTypeId } from '@/types';
import { reactorTypeBadges, reactorTypeNotes } from '../consts/reactorBadges';
import { formatRange } from '../helpers/range';
import styles from './ReactorEditor.module.scss';

type TypePickerProps = {
  idPrefix: string;
  value: ReactorTypeId;
  onChange: (typeId: ReactorTypeId) => void;
};

/** Доступні режими типу: «мезо, термо ⚠️». */
const modesText = (typeId: ReactorTypeId): string =>
  OPERATING_MODE_IDS.filter((modeId) => reactorModeCompatibility[typeId][modeId] !== 'blocked')
    .map(
      (modeId) =>
        `${operatingModeShortLabels[modeId]}${reactorModeCompatibility[typeId][modeId] === 'warn' ? ' ⚠️' : ''}`,
    )
    .join(', ');

/** Вибір типу реактора: картки з СР, навантаженням і доступними режимами. */
export const TypePicker = ({ idPrefix, value, onChange }: TypePickerProps) => {
  const titleId = `${idPrefix}-type-title`;
  return (
    <section className={styles.section}>
      <h3 id={titleId} className={styles.title}>
        Тип
      </h3>
      <div className={styles.cards} role="radiogroup" aria-labelledby={titleId}>
        {REACTOR_TYPE_IDS.map((typeId) => {
          const t = reactorTypes[typeId];
          return (
            <ChoiceCard
              key={typeId}
              title={reactorTypeLabels[typeId]}
              selected={value === typeId}
              onSelect={() => onChange(typeId)}
              badges={reactorTypeBadges[typeId].map((badge) => (
                <Badge key={badge.kind} kind={badge.kind} text={badge.text} />
              ))}
            >
              СР {formatRange(t.dryMatterMinPercent, t.dryMatterMaxPercent, '%')} · навантаження{' '}
              {formatRange(t.organicLoadMin, t.organicLoadMax, 'кг ХСК/(м³·добу)')} · режими:{' '}
              {modesText(typeId)}
              {reactorTypeNotes[typeId] && (
                <>
                  <br />
                  {reactorTypeNotes[typeId]}
                </>
              )}
            </ChoiceCard>
          );
        })}
      </div>
    </section>
  );
};
