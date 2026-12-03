// Направления для фильтра на главной (в этом порядке они стоят в фильтре).
// Если меняете список — поменяйте и варианты поля category в public/admin/config.yml.
export const CATEGORIES = [
  { id: 'esports', title: 'Киберспорт и трансляции' },
  { id: 'kv', title: 'Разработка Key Visual' },
  { id: 'print', title: 'Печатная продукция' },
  { id: 'ads', title: 'Реклама и SMM' },
] as const;

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id) as unknown as [
  (typeof CATEGORIES)[number]['id'],
  ...(typeof CATEGORIES)[number]['id'][],
];
