import { Badge } from '@/components/moduls/Badge';
import { ChoiceCard } from '@/components/moduls/ChoiceCard';
import { reactorSizeLabels } from '@/shared/consts/dictionaries';
import { formatNumber, formatPowerW, formatVolume } from '@/shared/helpers/format';
import { selectReactorSizeReference, useAppSelector } from '@/store';
import type { OperatingModeId, ReactorSizeId } from '@/types';
import { reactorSizeBadges } from '../consts/reactorBadges';
import styles from './ReactorEditor.module.scss';

type SizePickerProps = {
  idPrefix: string;
  /** Режим — від нього залежить Tᵢ і тепловтрати на картках */
  modeId: OperatingModeId;
  value: ReactorSizeId;
  onChange: (sizeId: ReactorSizeId) => void;
};

/** Вибір розміру: діаметр, обʼєм, тепловтрати взимку для вибраного режиму. */
export const SizePicker = ({ idPrefix, modeId, value, onChange }: SizePickerProps) => {
  const sizes = useAppSelector((state) => selectReactorSizeReference(state, modeId));
  const titleId = `${idPrefix}-size-title`;
  return (
    <section className={styles.section}>
      <h3 id={titleId} className={styles.title}>
        Розмір
      </h3>
      <div className={styles.sizeCards} role="radiogroup" aria-labelledby={titleId}>
        {sizes.map(({ size, geometry, heated, winterHeatLoss }) => {
          const badge = reactorSizeBadges[size.id];
          return (
            <ChoiceCard
              key={size.id}
              title={reactorSizeLabels[size.id]}
              selected={value === size.id}
              onSelect={() => onChange(size.id)}
              badges={<Badge kind={badge.kind} text={badge.text} />}
            >
              D {formatNumber(size.diameterM)} м
              <br />V {formatVolume(geometry.volumeM3)}
              <br />
              {heated ? `Q взимку ${formatPowerW(winterHeatLoss.totalW)}` : 'без обігріву'}
            </ChoiceCard>
          );
        })}
      </div>
    </section>
  );
};
