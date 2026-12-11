import { useCallback, useRef, useState } from 'react';
import { FullscreenOverlay, OverlayChip } from '@/components/moduls/FullscreenOverlay';
import { Button } from '@/components/ui/Button';
import { ExportButton } from '@/features/ExportButton';
import { periodLabels, seasonLabels } from '@/shared/consts/dictionaries';
import { formatEnergy, formatPercent } from '@/shared/helpers/format';
import {
  animationsPausedSet,
  selectAnimationsPaused,
  selectHousesScene,
  selectSystemTotals,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { HousesScene } from './HousesScene';
import styles from './HousesView.module.scss';

/** Подання «Доміки й тварини» (docs/REQUIREMENTS.md, розділ 6) + повноекранний режим. */
export const HousesView = () => {
  const dispatch = useAppDispatch();
  const scene = useAppSelector(selectHousesScene);
  const totals = useAppSelector(selectSystemTotals);
  const paused = useAppSelector(selectAnimationsPaused);
  const [fullscreen, setFullscreen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const viewRef = useRef<HTMLDivElement>(null);
  const closeFullscreen = useCallback(() => setFullscreen(false), []);

  const periodText =
    scene.period === 'year'
      ? periodLabels[scene.period]
      : `${periodLabels[scene.period]} · ${seasonLabels[scene.season]}`;
  const title = `Доміки: ${scene.farms.length} господарств, ${scene.reactors.length} реакторів; самозабезпечення ${formatPercent(scene.selfSufficiencyPercent)}`;

  return (
    <div className={styles.view} ref={viewRef}>
      <div className={styles.head}>
        <h2 className={styles.title}>Доміки й тварини · {periodText}</h2>
        <div className={styles.actions} data-export-ignore="">
          <Button size="sm" onClick={() => setFullscreen(true)}>
            На весь екран
          </Button>
          <ExportButton title="Доміки" getImageNode={() => viewRef.current} />
        </div>
      </div>

      <HousesScene scene={scene} paused={paused} title={title} />

      <p className={styles.legend}>
        Вікна світяться пропорційно K (темні — енергії бракує) · кількість іконок ∝ кількості тварин
        · рівень гною ∝ завантаженню реактора · бульбашки ∝ біогазу
        {scene.snowing ? ' · зима: сніг, пара й обігрів' : ''}
      </p>

      {fullscreen && (
        <FullscreenOverlay
          label="Доміки на весь екран"
          onClose={closeFullscreen}
          topLeft={
            <>
              <OverlayChip onClick={() => setInfoOpen((v) => !v)} pressed={infoOpen}>
                Інфо
              </OverlayChip>
              {infoOpen && (
                <div className={styles.info}>
                  <p>E = (Σ N·m·Y·φ) · q · η · частка переробленого гною</p>
                  <p>
                    E = {formatEnergy(totals.producedKWh, scene.period)} · E<sub>обігр</sub> ={' '}
                    {formatEnergy(totals.heatingKWh, scene.period)} · K ={' '}
                    {formatPercent(totals.selfSufficiencyPercent)}
                  </p>
                  <p>
                    Джерела: [A] Vaskina et al., SSRN 5115686 · [T] Teleszewski & Żukowski, 2018
                  </p>
                </div>
              )}
            </>
          }
          topRight={<OverlayChip onClick={closeFullscreen}>Закрити</OverlayChip>}
          bottomLeft={
            <OverlayChip onClick={() => dispatch(animationsPausedSet(!paused))} pressed={paused}>
              {paused ? 'Відновити анімацію' : 'Пауза анімації'}
            </OverlayChip>
          }
          bottomRight={<OverlayChip>{periodText}</OverlayChip>}
        >
          <div className={styles.fullscreenScene}>
            <HousesScene scene={scene} dark paused={paused} title={title} />
          </div>
        </FullscreenOverlay>
      )}
    </div>
  );
};
