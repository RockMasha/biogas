import { err, ok, type Result } from 'neverthrow';
import { z } from 'zod';
import {
  EnvValidationError,
  type AnimalParams,
  type ArticleAnimalId,
  type EnvIssue,
  type ModelConstants,
  type ReactorSize,
  type ReactorSizeId,
  type ReactorType,
  type ReactorTypeId,
} from '@/types';

// ---------------------------------------------------------------------
// Єдине місце, де читається import.meta.env (docs/DOMAIN.md, розділ 2.6).
// ---------------------------------------------------------------------

const presentString = z
  .string({
    error: (issue) => (issue.input === undefined ? 'змінна відсутня' : 'має бути рядком'),
  })
  .trim()
  .min(1, { error: 'порожнє значення' });

const numberValue = () => presentString.pipe(z.coerce.number({ error: 'має бути числом' }));

/** Будь-яке скінченне число (температури можуть бути відʼємні). */
const anyNumber = () => numberValue();
/** Число > 0. */
const positive = () => numberValue().pipe(z.number().positive({ error: 'має бути > 0' }));
/** Частка в (0, 1]. */
const share = () => positive().pipe(z.number().max(1, { error: 'має бути ≤ 1' }));
/** Необовʼязкове число > 0 (DM_MAX, OLR). */
const optionalPositive = () =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    positive().optional(),
  );
const flag = () =>
  presentString.pipe(
    z.enum(['true', 'false'], { error: 'має бути true або false' }).transform((v) => v === 'true'),
  );

const reactorTypeKeys = {
  coveredLagoon: 'COVERED_LAGOON',
  plugFlow: 'PLUG_FLOW',
  cstr: 'CSTR',
  fixedFilm: 'FIXED_FILM',
  dryFermentation: 'DRY_FERMENTATION',
} as const satisfies Record<ReactorTypeId, string>;

const animalKeys = {
  cattle: 'CATTLE',
  pigs: 'PIGS',
  poultry: 'POULTRY',
  sheepGoats: 'SHEEP_GOATS',
} as const satisfies Record<ArticleAnimalId, string>;

const sizeKeys = {
  small: 'SMALL',
  medium: 'MEDIUM',
  large: 'LARGE',
} as const satisfies Record<ReactorSizeId, string>;

/** Типи, у яких обігрів можна перемикати в UI (docs/DOMAIN.md, 2.3). */
const HEATING_TOGGLEABLE: readonly ReactorTypeId[] = ['cstr'];

const shape: Record<string, z.ZodType> = {
  VITE_METHANE_ENERGY_KWH_PER_M3: positive(),
  VITE_CHP_ELECTRIC_EFFICIENCY: share(),

  VITE_DAYS_IN_YEAR: positive(),
  VITE_MONTHS_IN_YEAR: positive(),
  VITE_HOURS_IN_DAY: positive(),
  VITE_WINTER_MONTHS: positive(),
  VITE_SEASON_FACTOR_WINTER: positive(),
  VITE_SEASON_FACTOR_SPRING: positive(),
  VITE_SEASON_FACTOR_SUMMER: positive(),
  VITE_SEASON_FACTOR_AUTUMN: positive(),

  VITE_MANURE_DENSITY_T_PER_M3: positive(),

  VITE_DIGESTER_INNER_TEMP_C: anyNumber(),
  VITE_WINTER_OUTDOOR_TEMP_C: anyNumber(),
  VITE_GROUND_TEMP_C: anyNumber(),
  VITE_U_COVER: positive(),
  VITE_U_WALL_AIR: positive(),
  VITE_U_WALL_GROUND: positive(),
  VITE_U_FLOOR: positive(),
  VITE_COVER_ANGLE_DEG: positive(),
  VITE_BURIED_DEPTH_M: positive(),

  VITE_SLIDER_MAX_CATTLE: positive(),
  VITE_SLIDER_MAX_PIGS: positive(),
  VITE_SLIDER_MAX_POULTRY: positive(),
  VITE_SLIDER_MAX_SHEEP_GOATS: positive(),
  VITE_SLIDER_MAX_CUSTOM: positive(),
};

for (const key of Object.values(animalKeys)) {
  shape[`VITE_${key}_MANURE_T_PER_YEAR`] = positive();
  shape[`VITE_${key}_BIOGAS_M3_PER_T`] = positive();
  shape[`VITE_${key}_METHANE_SHARE`] = share();
}

for (const key of Object.values(sizeKeys)) {
  shape[`VITE_REACTOR_${key}_DIAMETER_M`] = positive();
  shape[`VITE_REACTOR_${key}_HEIGHT_M`] = positive();
}

for (const key of Object.values(reactorTypeKeys)) {
  const prefix = `VITE_REACTOR_${key}`;
  shape[`${prefix}_HRT_MIN`] = positive();
  shape[`${prefix}_HRT_MAX`] = positive();
  shape[`${prefix}_HRT_DEFAULT`] = positive();
  shape[`${prefix}_DM_MIN`] = positive();
  shape[`${prefix}_DM_MAX`] = optionalPositive();
  shape[`${prefix}_OLR_MIN`] = optionalPositive();
  shape[`${prefix}_OLR_MAX`] = optionalPositive();
  shape[`${prefix}_HEATED`] = flag();
}

type ParsedEnv = Record<string, unknown>;

const readNumber = (values: ParsedEnv, key: string): number => {
  const value = values[key];
  return typeof value === 'number' ? value : Number.NaN;
};

const readOptionalNumber = (values: ParsedEnv, key: string): number | null => {
  const value = values[key];
  return typeof value === 'number' ? value : null;
};

const readFlag = (values: ParsedEnv, key: string): boolean => values[key] === true;

const envSchema = z.object(shape).superRefine(
  (values: ParsedEnv, ctx) => {
    const addIssue = (variable: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [variable], message });

    for (const key of Object.values(reactorTypeKeys)) {
      const prefix = `VITE_REACTOR_${key}`;
      const min = readNumber(values, `${prefix}_HRT_MIN`);
      const max = readNumber(values, `${prefix}_HRT_MAX`);
      const def = readNumber(values, `${prefix}_HRT_DEFAULT`);
      if (!(min <= def && def <= max)) {
        addIssue(`${prefix}_HRT_DEFAULT`, 'має виконуватись HRT_MIN ≤ HRT_DEFAULT ≤ HRT_MAX');
      }
    }

    const inner = readNumber(values, 'VITE_DIGESTER_INNER_TEMP_C');
    if (!(inner > readNumber(values, 'VITE_WINTER_OUTDOOR_TEMP_C'))) {
      addIssue('VITE_WINTER_OUTDOOR_TEMP_C', 'має бути нижчою за температуру в реакторі Tᵢ');
    }
    if (!(inner > readNumber(values, 'VITE_GROUND_TEMP_C'))) {
      addIssue('VITE_GROUND_TEMP_C', 'має бути нижчою за температуру в реакторі Tᵢ');
    }
  },
  // Перехресні перевірки запускаємо навіть тоді, коли інші змінні некоректні, щоб показати всі помилки.
  { when: () => true },
);

const buildConstants = (v: ParsedEnv): ModelConstants => {
  const animalDefaults = Object.fromEntries(
    Object.entries(animalKeys).map(([id, key]): [ArticleAnimalId, AnimalParams] => [
      id as ArticleAnimalId,
      {
        manureTPerYear: readNumber(v, `VITE_${key}_MANURE_T_PER_YEAR`),
        biogasM3PerT: readNumber(v, `VITE_${key}_BIOGAS_M3_PER_T`),
        methaneShare: readNumber(v, `VITE_${key}_METHANE_SHARE`),
      },
    ]),
  ) as Record<ArticleAnimalId, AnimalParams>;

  const reactorSizes = Object.fromEntries(
    Object.entries(sizeKeys).map(([id, key]): [ReactorSizeId, ReactorSize] => [
      id as ReactorSizeId,
      {
        id: id as ReactorSizeId,
        diameterM: readNumber(v, `VITE_REACTOR_${key}_DIAMETER_M`),
        heightM: readNumber(v, `VITE_REACTOR_${key}_HEIGHT_M`),
      },
    ]),
  ) as Record<ReactorSizeId, ReactorSize>;

  const reactorTypes = Object.fromEntries(
    Object.entries(reactorTypeKeys).map(([id, key]): [ReactorTypeId, ReactorType] => {
      const prefix = `VITE_REACTOR_${key}`;
      const typeId = id as ReactorTypeId;
      return [
        typeId,
        {
          id: typeId,
          hrtMinDays: readNumber(v, `${prefix}_HRT_MIN`),
          hrtMaxDays: readNumber(v, `${prefix}_HRT_MAX`),
          hrtDefaultDays: readNumber(v, `${prefix}_HRT_DEFAULT`),
          dryMatterMinPercent: readNumber(v, `${prefix}_DM_MIN`),
          dryMatterMaxPercent: readOptionalNumber(v, `${prefix}_DM_MAX`),
          organicLoadMin: readOptionalNumber(v, `${prefix}_OLR_MIN`),
          organicLoadMax: readOptionalNumber(v, `${prefix}_OLR_MAX`),
          heated: readFlag(v, `${prefix}_HEATED`),
          heatingToggleable: HEATING_TOGGLEABLE.includes(typeId),
        },
      ];
    }),
  ) as Record<ReactorTypeId, ReactorType>;

  return {
    energy: {
      methaneEnergyKWhPerM3: readNumber(v, 'VITE_METHANE_ENERGY_KWH_PER_M3'),
      chpElectricEfficiency: readNumber(v, 'VITE_CHP_ELECTRIC_EFFICIENCY'),
    },
    period: {
      daysInYear: readNumber(v, 'VITE_DAYS_IN_YEAR'),
      monthsInYear: readNumber(v, 'VITE_MONTHS_IN_YEAR'),
      hoursInDay: readNumber(v, 'VITE_HOURS_IN_DAY'),
      winterMonths: readNumber(v, 'VITE_WINTER_MONTHS'),
      seasonFactors: {
        winter: readNumber(v, 'VITE_SEASON_FACTOR_WINTER'),
        spring: readNumber(v, 'VITE_SEASON_FACTOR_SPRING'),
        summer: readNumber(v, 'VITE_SEASON_FACTOR_SUMMER'),
        autumn: readNumber(v, 'VITE_SEASON_FACTOR_AUTUMN'),
      },
    },
    heat: {
      innerTempC: readNumber(v, 'VITE_DIGESTER_INNER_TEMP_C'),
      winterOutdoorTempC: readNumber(v, 'VITE_WINTER_OUTDOOR_TEMP_C'),
      groundTempC: readNumber(v, 'VITE_GROUND_TEMP_C'),
      uCover: readNumber(v, 'VITE_U_COVER'),
      uWallAir: readNumber(v, 'VITE_U_WALL_AIR'),
      uWallGround: readNumber(v, 'VITE_U_WALL_GROUND'),
      uFloor: readNumber(v, 'VITE_U_FLOOR'),
      coverAngleDeg: readNumber(v, 'VITE_COVER_ANGLE_DEG'),
      buriedDepthM: readNumber(v, 'VITE_BURIED_DEPTH_M'),
    },
    manureDensityTPerM3: readNumber(v, 'VITE_MANURE_DENSITY_T_PER_M3'),
    animalDefaults,
    reactorTypes,
    reactorSizes,
    sliderMax: {
      cattle: readNumber(v, 'VITE_SLIDER_MAX_CATTLE'),
      pigs: readNumber(v, 'VITE_SLIDER_MAX_PIGS'),
      poultry: readNumber(v, 'VITE_SLIDER_MAX_POULTRY'),
      sheepGoats: readNumber(v, 'VITE_SLIDER_MAX_SHEEP_GOATS'),
      custom: readNumber(v, 'VITE_SLIDER_MAX_CUSTOM'),
    },
  };
};

/** Чиста функція: сирі змінні середовища → константи моделі або список помилок. */
export const parseEnv = (raw: unknown): Result<ModelConstants, EnvIssue[]> => {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    return err(
      parsed.error.issues.map((issue) => ({
        variable: String(issue.path[0] ?? '—'),
        message: issue.message,
      })),
    );
  }
  return ok(buildConstants(parsed.data));
};

/**
 * Типізовані константи моделі. Якщо .env невалідний — модуль кидає EnvValidationError
 * при завантаженні, і main.tsx показує екран зі списком некоректних змінних.
 */
export const env: ModelConstants = parseEnv(import.meta.env).match(
  (constants) => constants,
  (issues) => {
    throw new EnvValidationError(issues);
  },
);

export const { animalDefaults, reactorTypes, reactorSizes } = env;
