import {
  selectAnimalKinds,
  selectKindUsage,
  selectModifiedArticleKindIds,
  useAppSelector,
} from '@/store';
import styles from './AnimalCatalog.module.scss';
import { CustomKindForm } from './CustomKindForm';
import { KindCard } from './KindCard';

/** Довідник видів тварин: 4 зі статті [A] + власні види (docs/REQUIREMENTS.md, розділ 3). */
export const AnimalCatalog = () => {
  const kinds = useAppSelector(selectAnimalKinds);
  const modifiedIds = useAppSelector(selectModifiedArticleKindIds);
  const usage = useAppSelector(selectKindUsage);
  const articleKinds = kinds.filter((k) => k.origin === 'article');
  const customKinds = kinds.filter((k) => k.origin === 'custom');

  return (
    <div className={styles.catalog}>
      <section className={styles.section} aria-labelledby="catalog-article">
        <h3 id="catalog-article" className={styles.title}>
          Зі статті [A]
        </h3>
        <p className={styles.hint}>
          Параметри можна змінити для експерименту; змінене значення позначено, його можна
          повернути. Видаляти ці види не можна.
        </p>
        {articleKinds.map((kind) => (
          <KindCard
            key={kind.id}
            kind={kind}
            modified={modifiedIds.includes(kind.id)}
            usage={usage[kind.id] ?? 0}
          />
        ))}
      </section>

      <section className={styles.section} aria-labelledby="catalog-custom">
        <h3 id="catalog-custom" className={styles.title}>
          Власні види
        </h3>
        {customKinds.length === 0 && (
          <p className={styles.hint}>
            Поки немає. Додайте вид, якого немає в статті, — напр. коней.
          </p>
        )}
        {customKinds.map((kind) => (
          <KindCard key={kind.id} kind={kind} modified={false} usage={usage[kind.id] ?? 0} />
        ))}
        <CustomKindForm />
      </section>
    </div>
  );
};
