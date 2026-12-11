export type Period = 'day' | 'month' | 'year';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

/** Розподіл енергії між фермами (docs/DOMAIN.md, 1.6). */
export type AllocationMode = 'proportional' | 'needsFirst';

export type SystemView = 'schema' | 'houses' | 'charts' | 'table';

export type Theme = 'dark' | 'light';
