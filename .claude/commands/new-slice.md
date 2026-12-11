---
description: Створити модуль widget або feature за структурою проєкту
argument-hint: <Назва> <widget|feature>
---

Створи новий модуль `$1` у шарі `$2` за правилами CLAUDE.md, розділ 3.

1. Шлях: `src/widgets/$1/`, якщо `$2` = `widget`; `src/features/$1/`, якщо `$2` = `feature`. Будь-яке інше значення — зупинись і спитай.
2. Створи:
   - `components/$1.tsx` — функціональний компонент з іменованим експортом і пропсами через `type`;
   - `components/$1.module.scss` — лише CSS-змінні з `src/styles/_variables.scss`;
   - `index.ts` — публічний експорт модуля (назовні — тільки через нього).
3. Підпапки `hooks/ consts/ helpers/ types/` створюй лише тоді, коли в них зʼявляється код.
4. Дотримуйся правил імпорту: widget → features, components/*, shared, store, types; feature → components/*, shared, store, types. Жодної математики в компоненті — лише селектори зі `src/store`.
5. UI-тексти — українською, код — англійською.
6. Наприкінці запусти `npm run typecheck` і `npm run lint`.
