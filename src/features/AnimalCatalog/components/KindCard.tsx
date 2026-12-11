import { useState } from 'react';
import { Badge } from '@/components/moduls/Badge';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { TextInput } from '@/components/ui/TextInput';
import { NAME_MAX_LENGTH } from '@/shared/consts/ui';
import { nameSchema, optionalTextSchema, validate } from '@/shared/helpers/validation';
import { articleKindReset, customKindRemoved, kindUpdated, useAppDispatch } from '@/store';
import type { AnimalKind } from '@/types';
import { SOURCE_MAX_LENGTH } from '../consts/catalog';
import styles from './AnimalCatalog.module.scss';
import { IconPicker } from './IconPicker';
import { KindParamsFields } from './KindParamsFields';

type KindCardProps = {
  kind: AnimalKind;
  /** Параметри виду зі статті змінено (показати «повернути як у статті») */
  modified: boolean;
  /** У скількох господарствах використовується вид */
  usage: number;
};

const kindNameSchema = nameSchema(NAME_MAX_LENGTH);
const sourceSchema = optionalTextSchema(SOURCE_MAX_LENGTH);

/** Картка виду: параметри m, Y, φ; для власних — ще назва, іконка, джерело, видалення. */
export const KindCard = ({ kind, modified, usage }: KindCardProps) => {
  const dispatch = useAppDispatch();
  const isCustom = kind.origin === 'custom';
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [sourceDraft, setSourceDraft] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const update = (changes: Parameters<typeof kindUpdated>[0]['changes']) =>
    dispatch(kindUpdated({ id: kind.id, changes }));

  const handleName = (text: string) => {
    setNameDraft(text);
    const parsed = validate(kindNameSchema, text);
    setNameError(parsed.ok ? null : parsed.error);
    if (parsed.ok) update({ name: parsed.value });
  };

  const handleSource = (text: string) => {
    setSourceDraft(text);
    const parsed = validate(sourceSchema, text);
    if (parsed.ok) update({ source: parsed.value });
  };

  return (
    <article className={`${styles.card} ${modified ? styles.modified : ''}`}>
      <header className={styles.cardHead}>
        <Icon name={kind.icon} size="lg" />
        {isCustom ? (
          <div className={styles.grow}>
            <TextInput
              id={`kind-name-${kind.id}`}
              value={nameDraft ?? kind.name}
              onChange={handleName}
              maxLength={NAME_MAX_LENGTH}
              invalid={Boolean(nameError)}
            />
            {nameError && <p className={styles.error}>{nameError}</p>}
          </div>
        ) : (
          <h4 className={`${styles.kindName} ${styles.grow}`}>{kind.name}</h4>
        )}
        {isCustom ? (
          <Badge kind="custom" source={kind.source} />
        ) : modified ? (
          <Badge kind="assumption" text="змінено" />
        ) : (
          <Badge kind="article" text="зі статті [A]" source={kind.source} />
        )}
      </header>

      {isCustom && (
        <IconPicker
          value={kind.icon}
          onChange={(icon) => update({ icon })}
          label={`Іконка: ${kind.name}`}
        />
      )}

      <KindParamsFields params={kind} onChange={update} unitToggle={isCustom} />

      {isCustom && (
        <div className={styles.param}>
          <label htmlFor={`kind-source-${kind.id}`} className={styles.paramLabel}>
            Джерело
          </label>
          <TextInput
            id={`kind-source-${kind.id}`}
            value={sourceDraft ?? kind.source}
            onChange={handleSource}
            maxLength={SOURCE_MAX_LENGTH}
            placeholder="Вкажіть джерело даних"
          />
        </div>
      )}

      <footer className={styles.cardActions}>
        {!isCustom && modified && (
          <Button variant="ghost" size="sm" onClick={() => dispatch(articleKindReset(kind.id))}>
            Повернути як у статті
          </Button>
        )}
        {isCustom && !confirmDelete && (
          <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)}>
            <Icon name="trash" size="sm" />
            Видалити вид
          </Button>
        )}
        {isCustom && confirmDelete && (
          <div className={styles.confirm} role="alertdialog" aria-label="Підтвердження видалення">
            <p className={styles.confirmText}>
              {usage > 0
                ? `Вид використовується в господарствах: ${usage}. Тварин цього виду буде прибрано з них.`
                : 'Видалити вид із довідника?'}
            </p>
            <Button size="sm" onClick={() => dispatch(customKindRemoved(kind.id))}>
              Видалити
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
              Скасувати
            </Button>
          </div>
        )}
      </footer>
    </article>
  );
};
