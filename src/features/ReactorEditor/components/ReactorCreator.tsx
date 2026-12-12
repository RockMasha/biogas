import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { primaryOperatingMode } from '@/shared/consts/dictionaries';
import { DEFAULT_REACTOR_CONFIG, reactorAdded, useAppDispatch, type ReactorConfig } from '@/store';
import { ModePicker } from './ModePicker';
import styles from './ReactorEditor.module.scss';
import { SizePicker } from './SizePicker';
import { TypePicker } from './TypePicker';

/** Діалог «Додати реактор»: тип → режим → розмір (docs/REQUIREMENTS.md, 4.1). */
export const ReactorCreator = () => {
  const dispatch = useAppDispatch();
  const [config, setConfig] = useState<ReactorConfig>(DEFAULT_REACTOR_CONFIG);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    dispatch(reactorAdded(config));
  };

  return (
    <form className={styles.editor} onSubmit={submit}>
      <p className={styles.hint}>
        Оберіть тип, режим роботи й розмір. Назву і HRT можна змінити після додавання.
      </p>
      <TypePicker
        idPrefix="new-reactor"
        value={config.typeId}
        // Новий тип — основний режим типу
        onChange={(typeId) =>
          setConfig((prev) => ({ ...prev, typeId, modeId: primaryOperatingMode[typeId] }))
        }
      />
      <ModePicker
        idPrefix="new-reactor"
        typeId={config.typeId}
        value={config.modeId}
        onChange={(modeId) => setConfig((prev) => ({ ...prev, modeId }))}
      />
      <SizePicker
        idPrefix="new-reactor"
        modeId={config.modeId}
        value={config.sizeId}
        onChange={(sizeId) => setConfig((prev) => ({ ...prev, sizeId }))}
      />
      <div className={styles.actions}>
        <Button variant="accent" type="submit">
          <Icon name="plus" size="sm" />
          Додати реактор
        </Button>
      </div>
    </form>
  );
};
