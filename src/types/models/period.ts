/** Період показу: місяць, сезон (3 місяці, чверть року) або рік. */
export type Period = 'month' | 'season' | 'year';

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

/** Розподіл енергії між фермами (docs/DOMAIN.md, 1.6). */
export type AllocationMode = 'proportional' | 'needsFirst';

export type SystemView = 'houses' | 'charts' | 'table';

export type Theme = 'dark' | 'light';
