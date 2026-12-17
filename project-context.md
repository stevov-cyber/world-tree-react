# Контекст проекта: Мировое Древо Всех Королей

## О проекте
Интерактивная генеалогическая визуализация на React + TypeScript + Vite.
GitHub: https://github.com/tevov-cyber/world-tree-react (публичный, MIT)

## Стек
- **Frontend:** React 18 + TypeScript + Vite
- **Тесты:** Vitest (unit/integration) + Playwright (E2E)
- **CI/CD:** GitHub Actions (Node 22, автотесты при пуше)
- **Покрытие:** 80 тестов, 98% coverage на utils

## Что реализовано
✅ Карточки персон с drag&drop
✅ Блоки союзов (браки/любовницы) с цветовой кодировкой
✅ Pan&zoom, мини-карта
✅ Поиск по имени, фильтры по эпохам/поколениям
✅ Экспорт PNG (с обрезкой до границ древа)
✅ Модалки биографии, добавление/удаление персон
✅ Анимация появления + кнопка перезапуска
✅ BFS-поиск кратчайшего пути между персонами (с подсветкой карточек и линий)
✅ Рефакторинг: FamilyTree.tsx → treeLogic.ts
✅ Git + GitHub + CI/CD (GitHub Actions)
✅ Хедер исчезает при скролле, футер внизу, кнопка "вверх"
✅ Интерактивный таймлайн (шкала времени) с фильтрацией по годам и drag-and-drop выделением
✅ Drag-to-select на таймлайне (SVG + mouse events)
✅ Парсер дат из строк (parseDateRange) для legacy данных
✅ E2E-тест на таймлайн (Playwright drag-and-drop)
✅ 119 тестов (было 80) — +39 тестов

## Планы
- Таймлайн (шкала времени)
- Supabase (БД вместо localStorage)
- Контент (больше династий, портреты)
- Деплой на VPS через CI/CD (НУЖЕН НОВЫЙ ДОМЕН!)
- Telegram-бот для уведомлений о тестах

## ВАЖНО: Домены
- **worlddynasties.com** — это ПРИКРЫТИЕ VPN (3x-ui), НЕ использовать для проекта!
- Для проекта нужен отдельный домен (например, dynasty-tree.app)

## Сервер
- Ubuntu 24.04, IP 13.143.66.127, хостинг XorekCloud
- Nginx + Let's Encrypt (сертификаты до февраля 2027)
- 3x-ui панель: порт 47777, путь /NBIDqVZThyPaTAj3db/

---

## Ключевые файлы

### Бизнес-логика
- `src/utils/treeLogic.ts` — filterNodes, deleteNodeFromTree, addPersonToTree, findPath (BFS)
- `src/utils/generations.ts` — getGeneration, getBirthYear, GENERATION_COLORS, getGenerationColor
- `src/types.ts` — TypeScript типы (Person, Union, Edge, TreeData, AddPersonForm, Position, ContainerSize)
- `src/data.ts` — данные по умолчанию (Карл Великий и династия)

### Компоненты
- `src/components/FamilyTree.tsx` — главный компонент (рефакторинг: логика вынесена в treeLogic)
- `src/components/KingCard.tsx` — карточка персоны (drag&drop, подсветка пути)
- `src/components/UnionBlock.tsx` — блок союза (перетаскиваемый)
- `src/components/BioModal.tsx` — модалка биографии с удалением
- `src/components/AddPersonModal.tsx` — форма добавления персоны (с валидацией)
- `src/components/SearchBar.tsx` — поиск по имени + фильтр по эпохам
- `src/components/Minimap.tsx` — мини-карта для навигации
- `src/components/GenerationLegend.tsx` — легенда поколений с фильтрацией
- `src/components/ScrollToTopButton.tsx` — кнопка "стрелка вверх"
- `src/components/Header.tsx` — хедер (исчезает при скролле)
- `src/components/Footer.tsx` — футер

### Страницы
- `src/pages/HomePage.tsx` — главная
- `src/pages/AboutPage.tsx` — о проекте (с описанием BFS)
- `src/pages/ChroniclesPage.tsx` — хроники

### Конфиги
- `.github/workflows/test.yml` — CI workflow (Node 22, Vitest + Playwright)
- `playwright.config.ts` — конфиг E2E-тестов (testDir: './e2e', webServer на 5173)
- `vitest.config.ts` — конфиг unit-тестов (jsdom, coverage)
- `vite.config.ts` — конфиг Vite
- `tsconfig.json`, `tsconfig.node.json` — конфиги TypeScript (node types подключены)
- `.gitignore` — игнорирование node_modules, dist, coverage, .env
- `LICENSE.md` — MIT лицензия
- `README.md` — описание проекта с фичами и инструкциями

---

## Тестирование

### Статистика
- **Всего тестов:** 119 (все зелёные)
- **Unit (Vitest):** 52 теста
  - `generations.test.ts` — 18 тестов
  - `treeLogic.test.ts` — 34 теста (включая parseDateRange, filterByYearRange, intersectSets и 7 на BFS findPath)
- **Integration (Vitest + RTL):** 47 тестов
  - `KingCard.test.tsx` — 15 тестов
  - `BioModal.test.tsx` — 11 тестов
  - `AddPersonModal.test.tsx` — 12 тестов
  - `TimelineAxis.test.tsx` — 9 тестов (рендер, ARIA, percentToYear, маркеры)
- **E2E (Playwright):** 4 теста
  - `e2e/tree.spec.ts` — навигация, экспорт PNG
  - `src/test/setup.ts` — setup для тестов
  - `e2e/tree.spec.ts` — навигация, экспорт PNG, таймлайн drag-and-drop

### Покрытие (coverage)
- `src/utils/` — **98.59%** Statements, 100% Functions
- `src/components/` — ~15% (тянет вниз большой FamilyTree)
- **Общий:** ~26% Statements, ~37% Branches

### CI/CD (GitHub Actions)
- Файл: `.github/workflows/test.yml`
- Триггер: push в `main` + pull_request в `main`
- Шаги:
  1. Checkout кода
  2. Setup Node.js 22 (с кэшем npm)
  3. `npm ci` — установка зависимостей
  4. `npm run test:run` — unit + integration тесты
  5. `npx playwright install --with-deps chromium` — браузер для E2E
  6. `npm run test:e2e` — E2E тесты
- Время прогона: ~55 секунд (с кэшем)

### Команды
```bash
npm run test              # Vitest в watch-режиме
npm run test:run          # Vitest один раз (для CI)
npm run test:coverage     # Отчёт о покрытии (HTML в coverage/)
npm run test:e2e          # Playwright E2E тесты