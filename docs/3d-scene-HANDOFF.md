# 3D-сцена для BioGrid UA — инструкция для следующего Claude

Файл `biogas-unit-3d.html` — самодостаточная Three.js-сцена (three 0.169 с jsDelivr).
Предназначена для вида «Доміки». Расчёты остаются на сайте: сцена только показывает.

## Встраивание через iframe

```html
<iframe id="scene" src="biogas-unit-3d.html?embed=1&parent=https://ваш-сайт"></iframe>
```

`embed=1` прячет демо-панель и кнопки реакторов (после `setSystem` они прячутся и без него). `parent` — origin сайта (необязателен).

```js
const frame = document.getElementById('scene');
const send = (method, ...args) =>
  frame.contentWindow.postMessage({ type: 'biogas', method, args }, location.origin);

window.addEventListener('message', e => {
  if (e.source !== frame.contentWindow || e.data?.type !== 'biogas:event') return;
  if (e.data.event === 'ready') send('setSystem', buildScene(appState));
  if (e.data.event === 'select') openSidebar(e.data.detail);   // { kind: 'farm'|'reactor', id }
  if (e.data.event === 'error') console.error(e.data.detail);
});
```

Вызывайте `send('setSystem', ...)` при каждом изменении состояния сайта.
Без iframe те же методы есть в `window.BiogasAPI`, событие выбора — `biogas:select`.

## setSystem

```js
{
  season: 'winter',                  // winter | spring | summer | autumn
  farms: [                           // до 12: ряды по 4, не больше 3 рядов
    { id: 'f1', name: 'Господарство 1', color: '#2f75b5', K: 929 }
  ],
  reactors: [                        // до 4
    { id: 'r1', name: 'Реактор 1', type: 'complete_mix', load: 0.99, heated: true }
  ]
}
```

| Поле | Откуда на сайте | Что видно в сцене |
|---|---|---|
| `farms[].color` | цвет хозяйства | двери и вентиляция амбара |
| `farms[].K` | самозабезпечення хозяйства, % (по E_нетто) | подпись; окна горят при K ≥ 100 |
| `farms[].lit` | необязательно | принудительно включить или выключить окна |
| `reactors[].type` | тип реактора (таблица ниже) | модель реактора |
| `reactors[].load` | завантаження, 0..1 (не проценты) | уровень содержимого |
| `reactors[].heated` | «з обігрівом» (психрофильный — false) | огонёк у реактора |

`K: null` (нет данных) — окна тёмные. Всё, что сверх лимитов, не рисуется;
`BiogasAPI.setSystem` вернёт `{ hidden: { farms, reactors } }`.

| Тип на сайте | `type` |
|---|---|
| Накрита лагуна | `lagoon` |
| Витіснювальний | `plug_flow` |
| Повного перемішування | `complete_mix` |
| З фіксованою плівкою | `fixed_film` |
| Суха ферментація | `dry_ferm` |

## Реакторы и батареи
У каждого реактора своя батарея. В режиме `setSystem` реакторов ровно столько, сколько прислал сайт.
В автономном режиме каждый новый ряд амбаров (в длину) добавляет ещё один реактор того же типа и батарею.

## Чего в сцене нет
- Размер реактора и режим (психро/мезо/термо) внешне не различаются.
- Виды и количество животных не рисуются.
- Период день/месяц/год на картинку не влияет.
- UASB/IBR и ASBR убраны; `setSystem` с таким типом выдаст ошибку.

## Автономный режим
Без `setSystem` работает демо с заглушками из `DEFAULT_INPUTS`. Его расчёт — не модель сайта,
не переносите эти значения в BioGrid UA.
