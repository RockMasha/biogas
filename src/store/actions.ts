import { createAction } from '@reduxjs/toolkit';
import type { Scenario } from '@/types';

/** Завантажено сценарій (з localStorage або JSON-файлу) — кожен slice бере свою частину. */
export const scenarioLoaded = createAction<Scenario>('scenario/loaded');

/** «Новий сценарій» — повернення всіх slices до стану за замовчуванням. */
export const scenarioReset = createAction('scenario/reset');
