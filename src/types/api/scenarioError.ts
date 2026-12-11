/** Помилка імпорту чи відновлення сценарію (без throw — повертається в Result). */
export type ScenarioErrorCode =
  'invalidJson' | 'notScenario' | 'unsupportedVersion' | 'invalidData';

export type ScenarioError = {
  code: ScenarioErrorCode;
  /** Повідомлення для тосту українською */
  message: string;
  /** Конкретні проблеми, напр. «реактор 2: невідомий тип» */
  details: string[];
};
