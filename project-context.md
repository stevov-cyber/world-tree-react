# Контекст проекта: Мировое Древо Всех Королей

## О проекте
Интерактивная генеалогическая визуализация на React + TypeScript + Vite.
- Домен: worlddynasties.com
- Сервер: Ubuntu 24.04, IP 13.143.66.127
- Папка проекта: world-tree-react

## Что уже реализовано (фичи)
✅ Карточки персон с drag&drop
✅ Блоки союзов (браки/любовницы) — перетаскиваемые
✅ Pan&zoom поля
✅ Биографии в модалках (BioModal)
✅ Добавление/удаление персон
✅ Экспорт/импорт JSON
✅ Экспорт в PNG (с обрезкой до границ древа)
✅ Поиск по имени
✅ Фильтр по эпохам
✅ Мини-карта
✅ BFS-поиск пути между персонами
✅ Авто-выравнивание древа
✅ Цветовая кодировка поколений с легендой
✅ Анимация появления элементов
✅ Кнопка перезапуска анимации
✅ Кнопка "стрелка вверх"
✅ Хедер исчезает при скролле
✅ Футер в конце страницы
✅ Цветные линии связей по союзам (каждый брак — свой цвет)
✅ Цветные точки в карточках детей (показывают принадлежность к союзу)

## Стек тестирования
- **Unit-тесты**: Vitest (18 тестов для generations.ts)
- **Integration-тесты**: Vitest + React Testing Library (18 тестов: 7 для KingCard, 11 для BioModal)
- **E2E-тесты**: Playwright (3 теста для навигации и экспорта)
- **Итого**: 39 тестов, все проходят
- **Code coverage**: BioModal 100%, generations.ts 93%, KingCard.tsx 74%

## Ключевые файлы
- `src/components/FamilyTree.tsx` — главный компонент древа (не покрыт тестами)
- `src/components/KingCard.tsx` — карточка персоны (74% coverage, не покрыт drag)
- `src/components/BioModal.tsx` — модалка биографии (100% coverage)
- `src/components/UnionBlock.tsx` — блок союза
- `src/utils/generations.ts` — расчёт поколений (93% coverage)
- `e2e/tree.spec.ts` — E2E-тесты
- `vitest.config.ts` — конфиг Vitest (исключает e2e/)
- `playwright.config.ts` — конфиг Playwright (исключает src/)

## Что НЕ сделано (тесты)
❌ Тесты на drag в KingCard (строки 30-33, 52-61 — логика handleMouseDown/Move/Up)
❌ Тесты на FamilyTree (BFS, фильтрация, создание связей) — самый сложный файл, 0% coverage
❌ Тесты на AddPersonModal (создание связей, union'ы) — 0% coverage

## Текущий этап
Завершён полный цикл тестирования: unit → integration → E2E → coverage.
Пользователь хочет продолжить развитие проекта (новые фичи, контент), но боится, что новые изменения сломают существующие тесты.

## Важные технические детали
- TypeScript в strict mode, 0 ошибок
- Союзы перетаскиваются через unionOffsets в FamilyTree.tsx
- Цвета союзов задаются через unionMeta (палитра из 12 цветов)
- Экспорт PNG через html-to-image (не html2canvas)
- Vite dev-сервер на порту 5173

## Что делать дальше
Пользователь может:
1. Написать тесты на drag KingCard, FamilyTree, AddPersonModal
2. Добавить новые фичи (таймлайн, PDF, импорт из Wikipedia)
3. Добавить контент (новые династии, портреты)
4. Подготовиться к собеседованию QA Engineer

Если пользователь просит помочь с тестами — использовать существующую структуру (Vitest + RTL для unit/integration, Playwright для E2E).
Если пользователь просит помочь с фичами — сначала проверить, что существующие тесты проходят, потом добавлять новые.

====================================================================================================

# Контекст проекта: Мировое Древо Всех Королей

## О проекте
Интерактивная генеалогическая визуализация. React + TypeScript + Vite.
Домен: worlddynasties.com. Папка: world-tree-react.

## Фичи (реализованы)
✅ Карточки персон с drag&drop (полностью протестирован)
✅ Перетаскиваемые блоки союзов (UnionBlock + unionOffsets)
✅ Pan&zoom, мини-карта, BFS-поиск пути
✅ Модалки биографии, добавление/удаление персон
✅ Экспорт/импорт JSON, экспорт PNG (с обрезкой до границ древа)
✅ Поиск по имени, фильтры по эпохам/поколениям
✅ Цветовая кодировка поколений + цветные линии/точки союзов
✅ Анимация появления + кнопка перезапуска
✅ Хедер исчезает при скролле, футер внизу, кнопка "вверх"

## Тестирование (ЗАВЕРШЕНО, 76 тестов зелёные, 0 ошибок TS)
- Unit (Vitest): generations.test.ts (18), treeLogic.test.ts (17)
- Integration (Vitest+RTL): KingCard.test.tsx (15), BioModal.test.tsx (11), AddPersonModal.test.tsx (12)
- E2E (Playwright): e2e/tree.spec.ts (3)
- Coverage настроен: npm run test:coverage

## Ключевые файлы
- src/utils/treeLogic.ts — БИЗНЕС-ЛОГИКА (filterNodes, deleteNodeFromTree, addPersonToTree) ← вынесена из FamilyTree
- src/utils/generations.ts — расчёт поколений (93% coverage)
- src/components/FamilyTree.tsx — главный компонент (рефакторинг: логика в treeLogic, сам рендерит)
- src/components/KingCard.tsx (100%), BioModal.tsx (100%), AddPersonModal.tsx (покрыт)
- Конфиги: vitest.config.ts (exclude e2e/), playwright.config.ts (testDir e2e, channel chrome, baseURL)

## Технические детали
- TypeScript strict, 0 ошибок
- Экспорт PNG через html-to-image (НЕ html2canvas)
- Vite dev на 5173; Playwright сам запускает сервер (reuseExistingServer)
- npm run test (Vitest), npm run test:e2e (Playwright)

## Статус: тесты ЗАКРЫТЫ. Дальше — новые фичи / контент / подготовка к собеседованию QA.