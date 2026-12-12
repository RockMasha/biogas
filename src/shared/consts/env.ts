import { err, ok, type Result } from 'neverthrow';
import { z } from 'zod';
import {
  EnvValidationError,
  type AnimalParams,
  type ArticleAnimalId,
  type EnvIssue,
  type HrtRange,
  type ModelConstants,
  type OperatingMode,
  type OperatingModeId,
  type ReactorSize,
  type ReactorSizeId,
  type ReactorType,
  type ReactorTypeId,
  type Season,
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
/** Необовʼязкове число > 0 (DM_MAX, OLR, винятки HRT). */
const optionalPositive = () =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    positive().optional(),
  );
const gasKind = () =>
  presentString.pipe(z.enum(['biogas', 'methane'], { error: 'має бути biogas або methane' }));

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
  extraSmall: 'EXTRA_SMALL',
  small: 'SMALL',
  medium: 'MEDIUM',
  large: 'LARGE',
} as const satisfies Record<ReactorSizeId, string>;

const modeKeys = {
  psychrophilic: 'PSYCHROPHILIC',
  mesophilic: 'MESOPHILIC',
  thermophilic: 'THERMOPHILIC',
} as const satisfies Record<OperatingModeId, string>;

const seasonKeys = {
  winter: 'WINTER',
  spring: 'SPRING',
  summer: 'SUMMER',
  autumn: 'AUTUMN',
} as const satisfies Record<Season, string>;

/** Режими без обігріву: психрофільний реактор не гріють, Q = 0 (docs/DOMAIN.md, 1.3). */
const UNHEATED_MODES: readonly OperatingModeId[] = ['psychrophilic'];

const HRT_PARTS = ['MIN', 'MAX', 'DEFAULT'] as const;

const shape: Record<string, z.ZodType> = {
  VITE_METHANE_ENERGY_KWH_PER_M3: positive(),
  VITE_CHP_ELECTRIC_EFFICIENCY: share(),

  VITE_DAYS_IN_YEAR: positive(),
  VITE_MONTHS_IN_YEAR: positive(),
  VITE_HOURS_IN_DAY: positive(),
  VITE_SEASON_FACTOR_WINTER: positive(),
  VITE_SEASON_FACTOR_SPRING: positive(),
  VITE_SEASON_FACTOR_SUMMER: positive(),
  VITE_SEASON_FACTOR_AUTUMN: positive(),

  VITE_MANURE_DENSITY_T_PER_M3: positive(),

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

for (const key of Object.values(seasonKeys)) {
  shape[`VITE_OUTDOOR_TEMP_${key}_C`] = anyNumber();
}

for (const key of Object.values(modeKeys)) {
  const prefix = `VITE_MODE_${key}`;
  shape[`${prefix}_TEMP_MIN_C`] = anyNumber();
  shape[`${prefix}_TEMP_MAX_C`] = anyNumber();
  shape[`${prefix}_INNER_TEMP_C`] = anyNumber();
  for (const part of HRT_PARTS) shape[`${prefix}_HRT_${part}`] = positive();
  shape[`${prefix}_YIELD_FACTOR`] = positive();
  shape[`${prefix}_REF_PRODUCTIVITY_MIN`] = positive();
  shape[`${prefix}_REF_PRODUCTIVITY_MAX`] = optionalPositive();
  shape[`${prefix}_REF_GAS`] = gasKind();
}

for (const key of Object.values(reactorTypeKeys)) {
  const prefix = `VITE_REACTOR_${key}`;
  shape[`${prefix}_DM_MIN`] = positive();
  shape[`${prefix}_DM_MAX`] = optionalPositive();
  shape[`${prefix}_OLR_MIN`] = optionalPositive();
  shape[`${prefix}_OLR_MAX`] = optionalPositive();
  // Винятки HRT для пари тип + режим — необовʼязкові, але або всі три, або жодного.
  for (const modeKey of Object.values(modeKeys)) {
    for (const part of HRT_PARTS) shape[`${prefix}_${modeKey}_HRT_${part}`] = optionalPositive();
  }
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

const readHrt = (values: ParsedEnv, prefix: string): HrtRange => ({
  minDays: readNumber(values, `${prefix}_HRT_MIN`),
  maxDays: readNumber(values, `${prefix}_HRT_MAX`),
  defaultDays: readNumber(values, `${prefix}_HRT_DEFAULT`),
});

/** Виняток HRT для пари тип + режим: null, якщо змінних немає. */
const readOptionalHrt = (values: ParsedEnv, prefix: string): HrtRange | null =>
  HRT_PARTS.every((part) => typeof values[`${prefix}_HRT_${part}`] === 'number')
    ? readHrt(values, prefix)
    : null;

const envSchema = z.object(shape).superRefine(
  (values: ParsedEnv, ctx) => {
    const addIssue = (variable: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [variable], message });

    const checkHrt = (prefix: string) => {
      const { minDays, maxDays, defaultDays } = readHrt(values, prefix);
      if (!(minDays <= defaultDays && defaultDays <= maxDays)) {
        addIssue(`${prefix}_HRT_DEFAULT`, 'має виконуватись HRT_MIN ≤ HRT_DEFAULT ≤ HRT_MAX');
      }
    };

    const ground = readNumber(values, 'VITE_GROUND_TEMP_C');
    for (const key of Object.values(modeKeys)) {
      const prefix = `VITE_MODE_${key}`;
      checkHrt(prefix);
      const inner = readNumber(values, `${prefix}_INNER_TEMP_C`);
      const min = readNumber(values, `${prefix}_TEMP_MIN_C`);
      const max = readNumber(values, `${prefix}_TEMP_MAX_C`);
      if (!(min <= inner && inner <= max)) {
        addIssue(`${prefix}_INNER_TEMP_C`, 'має виконуватись TEMP_MIN ≤ INNER_TEMP ≤ TEMP_MAX');
      }
      if (!(inner > ground)) {
        addIssue(`${prefix}_INNER_TEMP_C`, 'має бути вищою за температуру ґрунту T_ґр');
      }
      const refMax = readOptionalNumber(values, `${prefix}_REF_PRODUCTIVITY_MAX`);
      if (refMax !== null && refMax < readNumber(values, `${prefix}_REF_PRODUCTIVITY_MIN`)) {
        addIssue(`${prefix}_REF_PRODUCTIVITY_MAX`, 'має бути ≥ REF_PRODUCTIVITY_MIN');
      }
    }

    for (const key of Object.values(reactorTypeKeys)) {
      for (const modeKey of Object.values(modeKeys)) {
        const prefix = `VITE_REACTOR_${key}_${modeKey}`;
        const present = HRT_PARTS.filter((part) => values[`${prefix}_HRT_${part}`] !== undefined);
        if (present.length === 0) continue;
        if (present.length < HRT_PARTS.length) {
          addIssue(`${prefix}_HRT_MIN`, 'виняток HRT задається трьома змінними: MIN, MAX, DEFAULT');
        } else {
          checkHrt(prefix);
        }
      }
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
      const hrtOverrides: Partial<Record<OperatingModeId, HrtRange>> = {};
      for (const [modeId, modeKey] of Object.entries(modeKeys)) {
        const range = readOptionalHrt(v, `${prefix}_${modeKey}`);
        if (range) hrtOverrides[modeId as OperatingModeId] = range;
      }
      return [
        typeId,
        {
          id: typeId,
          dryMatterMinPercent: readNumber(v, `${prefix}_DM_MIN`),
          dryMatterMaxPercent: readOptionalNumber(v, `${prefix}_DM_MAX`),
          organicLoadMin: readOptionalNumber(v, `${prefix}_OLR_MIN`),
          organicLoadMax: readOptionalNumber(v, `${prefix}_OLR_MAX`),
          hrtOverrides,
        },
      ];
    }),
  ) as Record<ReactorTypeId, ReactorType>;

  const operatingModes = Object.fromEntries(
    Object.entries(modeKeys).map(([id, key]): [OperatingModeId, OperatingMode] => {
      const prefix = `VITE_MODE_${key}`;
      const modeId = id as OperatingModeId;
      const gas = v[`${prefix}_REF_GAS`];
      return [
        modeId,
        {
          id: modeId,
          tempMinC: readNumber(v, `${prefix}_TEMP_MIN_C`),
          tempMaxC: readNumber(v, `${prefix}_TEMP_MAX_C`),
          innerTempC: readNumber(v, `${prefix}_INNER_TEMP_C`),
          hrt: readHrt(v, prefix),
          yieldFactor: readNumber(v, `${prefix}_YIELD_FACTOR`),
          heated: !UNHEATED_MODES.includes(modeId),
          reference: {
            gas: gas === 'biogas' ? 'biogas' : 'methane',
            min: readNumber(v, `${prefix}_REF_PRODUCTIVITY_MIN`),
            max: readOptionalNumber(v, `${prefix}_REF_PRODUCTIVITY_MAX`),
          },
        },
      ];
    }),
  ) as Record<OperatingModeId, OperatingMode>;

  const outdoorTempC = Object.fromEntries(
    Object.entries(seasonKeys).map(([season, key]) => [
      season,
      readNumber(v, `VITE_OUTDOOR_TEMP_${key}_C`),
    ]),
  ) as Record<Season, number>;

  return {
    energy: {
      methaneEnergyKWhPerM3: readNumber(v, 'VITE_METHANE_ENERGY_KWH_PER_M3'),
      chpElectricEfficiency: readNumber(v, 'VITE_CHP_ELECTRIC_EFFICIENCY'),
    },
    period: {
      daysInYear: readNumber(v, 'VITE_DAYS_IN_YEAR'),
      monthsInYear: readNumber(v, 'VITE_MONTHS_IN_YEAR'),
      hoursInDay: readNumber(v, 'VITE_HOURS_IN_DAY'),
      seasonFactors: {
        winter: readNumber(v, 'VITE_SEASON_FACTOR_WINTER'),
        spring: readNumber(v, 'VITE_SEASON_FACTOR_SPRING'),
        summer: readNumber(v, 'VITE_SEASON_FACTOR_SUMMER'),
        autumn: readNumber(v, 'VITE_SEASON_FACTOR_AUTUMN'),
      },
    },
    heat: {
      outdoorTempC,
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
    operatingModes,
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

export const { animalDefaults, reactorTypes, reactorSizes, operatingModes } = env;
