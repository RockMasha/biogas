import { err, ok, type Result } from 'neverthrow';
import { z } from 'zod';
import {
  defaultAnimalKinds,
  REACTOR_SIZE_IDS,
  REACTOR_TYPE_IDS,
} from '@/shared/consts/dictionaries';
import { reactorTypes } from '@/shared/consts/env';
import { FARM_COLORS, farmColorAt } from '@/shared/consts/farmColors';
import { NAME_MAX_LENGTH } from '@/shared/consts/ui';
import { clampHrtDays } from '@/shared/helpers/biogas/reactors';
import {
  SCENARIO_APP_ID,
  SCENARIO_VERSION,
  type AnimalIcon,
  type AnimalKind,
  type Scenario,
  type ScenarioError,
} from '@/types';

// Сценарій ↔ JSON: валідація zod, помилки — Result (neverthrow), без throw.

const ANIMAL_ICONS = [
  'cow',
  'pig',
  'chicken',
  'sheep',
  'goat',
  'horse',
  'rabbit',
  'duck',
  'turkey',
] as const satisfies readonly AnimalIcon[];

const SOURCE_MAX_LENGTH = 200;
const ID_MAX_LENGTH = 80;

const id = z.string().min(1).max(ID_MAX_LENGTH);
const name = z.string().trim().min(1, { error: 'порожня назва' }).max(NAME_MAX_LENGTH);

const kindSchema = z.object({
  id,
  name,
  icon: z.enum(ANIMAL_ICONS, { error: 'невідома іконка' }),
  origin: z.enum(['article', 'custom']),
  source: z.string().max(SOURCE_MAX_LENGTH),
  manureTPerYear: z.number().positive({ error: 'm має бути > 0' }),
  biogasM3PerT: z.number().positive({ error: 'Y має бути > 0' }),
  methaneShare: z
    .number()
    .positive({ error: 'φ має бути > 0' })
    .max(1, { error: 'φ має бути ≤ 1' }),
});

const farmSchema = z.object({
  id,
  name,
  color: z.string().max(ID_MAX_LENGTH),
  animals: z.record(
    z.string(),
    z
      .number()
      .int({ error: 'кількість голів — ціле число' })
      .min(0, { error: 'відʼємна кількість' }),
  ),
  consumptionKWhPerYear: z.number().min(0, { error: 'відʼємне споживання' }),
});

const reactorSchema = z.object({
  id,
  name,
  typeId: z.enum(REACTOR_TYPE_IDS as [string, ...string[]], { error: 'невідомий тип' }),
  sizeId: z.enum(REACTOR_SIZE_IDS as [string, ...string[]], { error: 'невідомий розмір' }),
  hrtDays: z.number().positive({ error: 'HRT має бути > 0' }),
  heated: z.boolean(),
});

const scenarioSchema = z.object({
  app: z.literal(SCENARIO_APP_ID),
  version: z.literal(SCENARIO_VERSION),
  savedAt: z.string(),
  name: z.string().trim().max(NAME_MAX_LENGTH),
  farms: z.array(farmSchema),
  reactors: z.array(reactorSchema),
  animalKinds: z.array(kindSchema),
  simulation: z.object({
    period: z.enum(['day', 'month', 'year']),
    season: z.enum(['winter', 'spring', 'summer', 'autumn']),
    allocation: z.enum(['proportional', 'needsFirst']),
    efficiencyOverride: z.number().positive().max(1).nullable(),
  }),
  view: z.enum(['houses', 'charts', 'table']),
});

const sectionLabels: Record<string, string> = {
  farms: 'господарство',
  reactors: 'реактор',
  animalKinds: 'вид тварин',
  simulation: 'налаштування',
};

/** ['reactors', 1, 'typeId'] → «реактор 2 · typeId». */
const describePath = (path: readonly PropertyKey[]): string => {
  const [section, index, ...rest] = path;
  const label = sectionLabels[String(section)] ?? String(section ?? '');
  const position =
    typeof index === 'number' ? ` ${index + 1}` : index === undefined ? '' : ` · ${String(index)}`;
  const tail = rest.length > 0 ? ` · ${rest.map(String).join('.')}` : '';
  return `${label}${position}${tail}`;
};

const invalid = (details: string[]): ScenarioError => ({
  code: 'invalidData',
  message: 'Файл сценарію містить некоректні дані',
  details,
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Перевіряє обʼєкт сценарію й узгоджує посилання (види, типи реакторів, кольори). */
export const parseScenario = (data: unknown): Result<Scenario, ScenarioError> => {
  if (!isRecord(data) || data.app !== SCENARIO_APP_ID) {
    return err({ code: 'notScenario', message: 'Файл не є сценарієм BioGrid UA', details: [] });
  }
  if (data.version !== SCENARIO_VERSION) {
    return err({
      code: 'unsupportedVersion',
      message: `Версія сценарію ${String(data.version)} не підтримується`,
      details: [],
    });
  }

  const parsed = scenarioSchema.safeParse(data);
  if (!parsed.success) {
    return err(invalid(parsed.error.issues.map((i) => `${describePath(i.path)}: ${i.message}`)));
  }
  const raw = parsed.data;
  const problems: string[] = [];

  // Довідник: 4 види зі статті мають бути завжди; бракує — додаємо з .env.
  const kinds: AnimalKind[] = raw.animalKinds.map((k) => ({ ...k }));
  const kindIds = new Set<string>();
  for (const kind of kinds) {
    if (kindIds.has(kind.id)) problems.push(`вид тварин «${kind.name}»: повторюваний id`);
    kindIds.add(kind.id);
  }
  for (const article of defaultAnimalKinds) {
    if (!kindIds.has(article.id)) {
      kinds.push({ ...article });
      kindIds.add(article.id);
    }
  }

  const farms = raw.farms.map((farm, index) => {
    for (const kindId of Object.keys(farm.animals)) {
      if (!kindIds.has(kindId))
        problems.push(`господарство ${index + 1}: невідомий вид «${kindId}»`);
    }
    return {
      ...farm,
      // Колір — лише з палітри (у стилі ніщо стороннє не потрапляє)
      color: (FARM_COLORS as readonly string[]).includes(farm.color)
        ? farm.color
        : farmColorAt(index),
    };
  });

  const reactors = raw.reactors.map((reactor) => {
    const type = reactorTypes[reactor.typeId as keyof typeof reactorTypes];
    return {
      ...reactor,
      typeId: type.id,
      sizeId: reactor.sizeId as Scenario['reactors'][number]['sizeId'],
      hrtDays: clampHrtDays(reactor.hrtDays, type),
      heated: type.heatingToggleable ? reactor.heated : type.heated,
    };
  });

  if (problems.length > 0) return err(invalid(problems));

  return ok({ ...raw, animalKinds: kinds, farms, reactors });
};

/** Текст файлу → сценарій. */
export const parseScenarioJson = (text: string): Result<Scenario, ScenarioError> => {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return err({ code: 'invalidJson', message: 'Файл не є коректним JSON', details: [] });
  }
  return parseScenario(data);
};

export type ScenarioParts = Omit<Scenario, 'app' | 'version' | 'savedAt'>;

/** Збирає сценарій для збереження. */
export const buildScenario = (parts: ScenarioParts, savedAt: Date): Scenario => ({
  app: SCENARIO_APP_ID,
  version: SCENARIO_VERSION,
  savedAt: savedAt.toISOString(),
  ...parts,
});

export const scenarioToJson = (scenario: Scenario): string => JSON.stringify(scenario, null, 2);
