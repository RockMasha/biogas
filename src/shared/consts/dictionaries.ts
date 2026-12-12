import type {
  AnimalIcon,
  AnimalKind,
  ArticleAnimalId,
  ModeCompatibility,
  OperatingModeId,
  Period,
  ReactorSizeId,
  ReactorTypeId,
  Season,
} from '@/types';
import { animalDefaults } from './env';

/** Підписи й іконки 4 видів зі статті [A]. Числові параметри — з .env. */
const articleAnimalMeta: Record<ArticleAnimalId, { name: string; icon: AnimalIcon }> = {
  cattle: { name: 'ВРХ', icon: 'cow' },
  pigs: { name: 'Свині', icon: 'pig' },
  poultry: { name: 'Птиця', icon: 'chicken' },
  sheepGoats: { name: 'Вівці та кози', icon: 'sheep' },
};

export const ARTICLE_ANIMAL_IDS: readonly ArticleAnimalId[] = [
  'cattle',
  'pigs',
  'poultry',
  'sheepGoats',
];

export const ARTICLE_SOURCE = '[A] Vaskina et al., SSRN 5115686';

/** Довідник видів за замовчуванням: 4 види зі статті. */
export const defaultAnimalKinds: AnimalKind[] = ARTICLE_ANIMAL_IDS.map((id) => ({
  id,
  ...articleAnimalMeta[id],
  ...animalDefaults[id],
  origin: 'article',
  source: ARTICLE_SOURCE,
}));

export const isArticleAnimalId = (id: string): id is ArticleAnimalId =>
  (ARTICLE_ANIMAL_IDS as readonly string[]).includes(id);

export const REACTOR_TYPE_IDS: readonly ReactorTypeId[] = [
  'coveredLagoon',
  'plugFlow',
  'cstr',
  'fixedFilm',
  'dryFermentation',
];

export const reactorTypeLabels: Record<ReactorTypeId, string> = {
  coveredLagoon: 'Накрита лагуна',
  plugFlow: 'Витіснювальний',
  cstr: 'Повного перемішування',
  fixedFilm: 'З фіксованою плівкою',
  dryFermentation: 'Суха ферментація',
};

export const OPERATING_MODE_IDS: readonly OperatingModeId[] = [
  'psychrophilic',
  'mesophilic',
  'thermophilic',
];

export const operatingModeLabels: Record<OperatingModeId, string> = {
  psychrophilic: 'Психрофільний',
  mesophilic: 'Мезофільний',
  thermophilic: 'Термофільний',
};

export const operatingModeShortLabels: Record<OperatingModeId, string> = {
  psychrophilic: 'психро',
  mesophilic: 'мезо',
  thermophilic: 'термо',
};

/** Сумісність типу й режиму (таблиця команди, docs/DOMAIN.md, 2.7). */
export const reactorModeCompatibility: Record<
  ReactorTypeId,
  Record<OperatingModeId, ModeCompatibility>
> = {
  coveredLagoon: { psychrophilic: 'ok', mesophilic: 'warn', thermophilic: 'blocked' },
  plugFlow: { psychrophilic: 'ok', mesophilic: 'ok', thermophilic: 'warn' },
  cstr: { psychrophilic: 'blocked', mesophilic: 'ok', thermophilic: 'ok' },
  fixedFilm: { psychrophilic: 'blocked', mesophilic: 'ok', thermophilic: 'warn' },
  dryFermentation: { psychrophilic: 'blocked', mesophilic: 'ok', thermophilic: 'ok' },
};

/** Основний режим типу — за замовчуванням при створенні та зміні типу. */
export const primaryOperatingMode: Record<ReactorTypeId, OperatingModeId> = {
  coveredLagoon: 'psychrophilic',
  plugFlow: 'mesophilic',
  cstr: 'mesophilic',
  fixedFilm: 'mesophilic',
  dryFermentation: 'mesophilic',
};

/** Пояснення для пар тип + режим з позначкою ⚠️ (і примітки для ✅). */
export const reactorModeNotes: Partial<
  Record<ReactorTypeId, Partial<Record<OperatingModeId, string>>>
> = {
  coveredLagoon: { mesophilic: 'Лагуни зазвичай не гріють — нетиповий режим для цього типу.' },
  plugFlow: { thermophilic: 'Нетиповий режим для витіснювального реактора.' },
  fixedFilm: {
    mesophilic: 'Обігрів обовʼязковий.',
    thermophilic: 'Нетиповий режим для реактора з фіксованою плівкою.',
  },
};

export const SEASON_IDS: readonly Season[] = ['winter', 'spring', 'summer', 'autumn'];

export const REACTOR_SIZE_IDS: readonly ReactorSizeId[] = [
  'extraSmall',
  'small',
  'medium',
  'large',
];

export const reactorSizeLabels: Record<ReactorSizeId, string> = {
  extraSmall: 'Дуже малий',
  small: 'Малий',
  medium: 'Середній',
  large: 'Великий',
};

export const periodLabels: Record<Period, string> = {
  month: 'Місяць',
  season: 'Сезон',
  year: 'Рік',
};

export const seasonLabels: Record<Season, string> = {
  winter: 'Зима',
  spring: 'Весна',
  summer: 'Літо',
  autumn: 'Осінь',
};

/** Тип і розмір реактора за замовчуванням (docs/REQUIREMENTS.md, розділ 4); режим — основний для типу. */
export const DEFAULT_REACTOR_TYPE: ReactorTypeId = 'cstr';
export const DEFAULT_REACTOR_SIZE: ReactorSizeId = 'medium';
