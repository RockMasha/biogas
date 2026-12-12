import { EntityCard } from '@/components/moduls/EntityCard';
import { ProgressBar } from '@/components/moduls/ProgressBar';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import {
  operatingModeShortLabels,
  reactorSizeLabels,
  reactorTypeLabels,
} from '@/shared/consts/dictionaries';
import { formatEnergy, formatNumber, formatShare } from '@/shared/helpers/format';
import {
  reactorCloned,
  reactorCreatorOpened,
  reactorEditorOpened,
  reactorRemoved,
  selectEditingReactorId,
  selectPeriod,
  selectReactorResults,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { ReactorIllustration } from './ReactorIllustration';
import styles from './ReactorList.module.scss';

/** Ліва зона: картки реакторів (docs/REQUIREMENTS.md, 1.1). */
export const ReactorList = () => {
  const dispatch = useAppDispatch();
  const reactors = useAppSelector(selectReactorResults);
  const editingId = useAppSelector(selectEditingReactorId);
  const period = useAppSelector(selectPeriod);

  return (
    <section className={styles.list} aria-labelledby="reactors-title">
      <div className={styles.head}>
        <h2 id="reactors-title" className={styles.title}>
          Реактори
        </h2>
        <Button variant="accent" size="sm" onClick={() => dispatch(reactorCreatorOpened())}>
          <Icon name="plus" size="sm" />
          Додати
        </Button>
      </div>

      {reactors.length === 0 && (
        <p className={styles.empty}>Немає реакторів — гній нікуди переробляти. Додайте реактор.</p>
      )}

      {reactors.map((reactor) => (
        <EntityCard
          key={reactor.id}
          title={reactor.name}
          active={editingId === reactor.id}
          onOpen={() => dispatch(reactorEditorOpened(reactor.id))}
          openLabel={`Відкрити редактор: ${reactor.name}`}
          illustration={
            <ReactorIllustration
              sizeId={reactor.sizeId}
              loadShare={reactor.loadShare}
              heated={reactor.heated}
            />
          }
          chip={`${reactorTypeLabels[reactor.typeId]} · ${operatingModeShortLabels[reactor.modeId]} ${formatNumber(reactor.innerTempC)} °C · ${reactorSizeLabels[reactor.sizeId]}`}
          meta={
            <span className={styles.meta}>
              <span>завантаження {formatShare(reactor.loadShare)}</span>
              <span className={styles.heat}>
                {reactor.heated ? (
                  <>
                    <Icon name="flame" size="sm" title="з обігрівом" />з обігрівом · E
                    <sub>обігр</sub> {formatEnergy(reactor.heatingKWh, period)}
                  </>
                ) : (
                  'без обігріву'
                )}
              </span>
              <span className={styles.bar}>
                <ProgressBar share={reactor.loadShare} label={`Завантаження ${reactor.name}`} />
              </span>
            </span>
          }
          actions={
            <>
              <Button variant="ghost" size="sm" onClick={() => dispatch(reactorCloned(reactor.id))}>
                <Icon name="copy" size="sm" />
                Клонувати
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => dispatch(reactorRemoved(reactor.id))}
                aria-label={`Видалити ${reactor.name}`}
              >
                <Icon name="trash" size="sm" />
                Видалити
              </Button>
            </>
          }
        />
      ))}
    </section>
  );
};
