import { useRef, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { downloadBlob, toFileSlug } from '@/shared/helpers/download';
import { buildScenario, parseScenarioJson, scenarioToJson } from '@/shared/helpers/scenario';
import {
  scenarioLoaded,
  scenarioReset,
  selectScenarioParts,
  toastShown,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import styles from './ScenarioIO.module.scss';

/** Найбільший файл сценарію, що приймаємо, байт (захист від випадкового великого файлу) */
const MAX_FILE_BYTES = 2_000_000;

/** Експорт / імпорт сценарію в JSON (docs/REQUIREMENTS.md, 6.2). */
export const ScenarioIO = () => {
  const dispatch = useAppDispatch();
  const parts = useAppSelector(selectScenarioParts);
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const save = () => {
    const now = new Date();
    const json = scenarioToJson(buildScenario(parts, now));
    downloadBlob(
      new Blob([json], { type: 'application/json' }),
      `biogrid_${toFileSlug(parts.name)}_${now.toISOString().slice(0, 10)}.json`,
    );
    dispatch(toastShown({ tone: 'success', title: 'Сценарій збережено у файл' }));
  };

  const open = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      dispatch(toastShown({ tone: 'error', title: 'Файл завеликий для сценарію BioGrid UA' }));
      return;
    }
    let text: string;
    try {
      text = await file.text();
    } catch {
      dispatch(toastShown({ tone: 'error', title: 'Не вдалося прочитати файл' }));
      return;
    }
    parseScenarioJson(text).match(
      (scenario) => {
        dispatch(scenarioLoaded(scenario));
        dispatch(toastShown({ tone: 'success', title: `Сценарій «${scenario.name}» завантажено` }));
      },
      (error) =>
        dispatch(toastShown({ tone: 'error', title: error.message, details: error.details })),
    );
  };

  return (
    <div className={styles.io}>
      <div className={styles.row}>
        <Button variant="accent" size="sm" onClick={save}>
          Зберегти сценарій (JSON)
        </Button>
        <Button size="sm" onClick={() => fileRef.current?.click()}>
          Відкрити сценарій…
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className={styles.file}
          onChange={open}
          tabIndex={-1}
          aria-hidden
        />
      </div>
      {confirmReset ? (
        <div className={styles.row} role="alertdialog" aria-label="Підтвердження нового сценарію">
          <span className={styles.hint}>Усі ферми, реактори й власні види буде скинуто.</span>
          <Button
            size="sm"
            onClick={() => {
              dispatch(scenarioReset());
              setConfirmReset(false);
              dispatch(
                toastShown({ tone: 'info', title: 'Новий сценарій: стан за замовчуванням' }),
              );
            }}
          >
            Скинути
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
            Скасувати
          </Button>
        </div>
      ) : (
        <Button variant="ghost" size="sm" onClick={() => setConfirmReset(true)}>
          Новий сценарій
        </Button>
      )}
      <p className={styles.hint}>Стан зберігається автоматично в цьому браузері.</p>
    </div>
  );
};
