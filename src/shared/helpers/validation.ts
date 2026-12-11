import { z } from 'zod';

// Валідація введення користувача (zod), повідомлення українською.

/** «12 345,5» → «12345.5»: прибираємо пробіли між розрядами, кома → крапка. */
const normalizeNumberText = (text: string): string => text.replace(/\s/g, '').replace(',', '.');

/** Рядок із поля вводу → число (будь-яке скінченне). */
export const numberFromText = () =>
  z
    .string()
    .transform(normalizeNumberText)
    .pipe(
      z
        .string()
        .min(1, { error: 'Введіть число' })
        .pipe(z.coerce.number({ error: 'Введіть число' })),
    );

/** Кількість голів: ціле, ≥ 0. */
export const headCountSchema = numberFromText().pipe(
  z
    .number()
    .int({ error: 'Кількість голів — ціле число' })
    .min(0, { error: 'Кількість не може бути відʼємною' }),
);

/** Невідʼємне число (напр. E_потр). */
export const nonNegativeSchema = numberFromText().pipe(
  z.number().min(0, { error: 'Значення не може бути відʼємним' }),
);

/** Число в межах [min, max] з одиницею в повідомленні. */
export const rangeSchema = (min: number, max: number, unitLabel: string) =>
  numberFromText().pipe(
    z
      .number()
      .min(min, { error: `Не менше ${String(min).replace('.', ',')} ${unitLabel}` })
      .max(max, { error: `Не більше ${String(max).replace('.', ',')} ${unitLabel}` }),
  );

/** Назва: непорожня, обмеженої довжини. */
export const nameSchema = (maxLength: number) =>
  z
    .string()
    .trim()
    .min(1, { error: 'Назва не може бути порожньою' })
    .max(maxLength, { error: `Не довше ${maxLength} символів` });

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string };

/** Запускає схему й повертає значення або перше повідомлення про помилку. */
export const validate = <T>(schema: z.ZodType<T>, input: unknown): ValidationResult<T> => {
  const result = schema.safeParse(input);
  return result.success
    ? { ok: true, value: result.data }
    : { ok: false, error: result.error.issues[0]?.message ?? 'Некоректне значення' };
};

/** Додатне число (m, Y). */
export const positiveSchema = numberFromText().pipe(
  z.number().positive({ error: 'Значення має бути більше 0' }),
);

/** Частка в (0, 1] (φ). */
export const shareSchema = numberFromText().pipe(
  z
    .number()
    .positive({ error: 'Частка має бути більше 0' })
    .max(1, { error: 'Частка не може бути більше 1' }),
);

/** Необовʼязковий текст обмеженої довжини (джерело). */
export const optionalTextSchema = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength, { error: `Не довше ${maxLength} символів` });
