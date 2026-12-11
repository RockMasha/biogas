import { EntityCard } from '@/components/moduls/EntityCard';
import { Gauge } from '@/components/moduls/Gauge';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { CARD_ANIMAL_ICONS_MAX } from '@/shared/consts/ui';
import { formatInteger } from '@/shared/helpers/format';
import {
  catalogOpened,
  farmAdded,
  farmCloned,
  farmEditorOpened,
  farmRemoved,
  selectAnimalKinds,
  selectEditingFarmId,
  selectFarmResults,
  selectFarms,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { FarmIllustration } from './FarmIllustration';
import styles from './FarmList.module.scss';

/** Ліва зона: картки господарств (docs/REQUIREMENTS.md, 1.1). */
export const FarmList = () => {
  const dispatch = useAppDispatch();
  const farms = useAppSelector(selectFarms);
  const results = useAppSelector(selectFarmResults);
  const kinds = useAppSelector(selectAnimalKinds);
  const editingId = useAppSelector(selectEditingFarmId);

  return (
    <section className={styles.list} aria-labelledby="farms-title">
      <div className={styles.head}>
        <h2 id="farms-title" className={styles.title}>
          Господарства
        </h2>
        <Button variant="accent" size="sm" onClick={() => dispatch(farmAdded())}>
          <Icon name="plus" size="sm" />
          Додати
        </Button>
      </div>
      <Button variant="ghost" size="sm" onClick={() => dispatch(catalogOpened())}>
        <Icon name="cow" size="sm" />
        Види тварин ↗
      </Button>

      {farms.length === 0 && (
        <p className={styles.empty}>
          Немає господарств. Додайте перше — тварин і споживання вкажете в редакторі.
        </p>
      )}

      {farms.map((farm) => {
        const result = results.find((r) => r.id === farm.id);
        const farmKinds = kinds.filter((kind) => (farm.animals[kind.id] ?? 0) > 0);
        return (
          <EntityCard
            key={farm.id}
            title={farm.name}
            active={editingId === farm.id}
            onOpen={() => dispatch(farmEditorOpened(farm.id))}
            openLabel={`Відкрити редактор: ${farm.name}`}
            illustration={
              <FarmIllustration
                color={farm.color}
                kinds={farmKinds.slice(0, CARD_ANIMAL_ICONS_MAX)}
              />
            }
            chip={farmKinds.length > 0 ? farmKinds.map((k) => k.name).join(' · ') : 'без тварин'}
            meta={
              farmKinds.length > 0 ? (
                farmKinds.map((kind) => (
                  <span key={kind.id} className={styles.count}>
                    <Icon name={kind.icon} size="sm" title={kind.name} />
                    {formatInteger(farm.animals[kind.id])}
                  </span>
                ))
              ) : (
                <span>додайте тварин ↗</span>
              )
            }
            indicator={
              <Gauge
                size="ring"
                percent={result?.selfSufficiencyPercent ?? null}
                label={`K ${farm.name}`}
              />
            }
            actions={
              <>
                <Button variant="ghost" size="sm" onClick={() => dispatch(farmCloned(farm.id))}>
                  <Icon name="copy" size="sm" />
                  Клонувати
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => dispatch(farmRemoved(farm.id))}
                  aria-label={`Видалити ${farm.name}`}
                >
                  <Icon name="trash" size="sm" />
                  Видалити
                </Button>
              </>
            }
          />
        );
      })}
    </section>
  );
};
