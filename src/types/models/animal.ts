/** Ідентифікатори 4 видів зі статті [A]. Власні види мають довільний рядковий id. */
export type ArticleAnimalId = 'cattle' | 'pigs' | 'poultry' | 'sheepGoats';

export type AnimalKindId = string;

/** Звідки параметри виду: зі статті [A] чи задав користувач. */
export type AnimalOrigin = 'article' | 'custom';

export type AnimalIcon =
  'cow' | 'pig' | 'chicken' | 'sheep' | 'goat' | 'horse' | 'rabbit' | 'duck' | 'turkey';

/** Параметри одного виду для формул F1–F4. */
export type AnimalParams = {
  /** m — гній від однієї тварини, т/рік */
  manureTPerYear: number;
  /** Y — вихід біогазу, м³ на 1 т гною */
  biogasM3PerT: number;
  /** φ — частка метану в біогазі, 0–1 */
  methaneShare: number;
};

export type AnimalKind = AnimalParams & {
  id: AnimalKindId;
  name: string;
  icon: AnimalIcon;
  origin: AnimalOrigin;
  /** Текстове джерело для власних видів */
  source: string;
};

/** Кількість голів за видами: id виду → N. */
export type AnimalCounts = Record<AnimalKindId, number>;
