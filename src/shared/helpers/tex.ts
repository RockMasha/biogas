// Перетворення відформатованих чисел (uk-UA) на TeX для KaTeX.

/** «12 345,6» → «12\,345{,}6»: нерозривні пробіли → тонкі, кома без зайвого відступу. */
export const numberToTex = (formatted: string): string =>
  // Спершу кома (десятковий роздільник), потім пробіли — інакше зачепимо кому в «\,».
  formatted.replace(/,/g, '{,}').replace(/[\u00a0\u202f ]/g, '\\,');

/** Текст у формулі (одиниці, підписи кирилицею). */
export const texText = (text: string): string => `\\text{${text.replace(/[{}\\]/g, '')}}`;
