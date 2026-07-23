# Дизайн: демо-приложение `otus-change-detection-demo`

> Спецификация плана сборки. Первоисточник требований к приложению — `task.md`
> (детальный бриф). Этот документ фиксирует то, что бриф оставляет неявным:
> **план сборки как граф git-веток**, порядок работы и criterии verification.

## Цель

Демо-стенд для вебинара «Change Detection» (Angular 22). Две функции:
1. **Заготовка `main`** — дерево компонентов + визуальный счётчик CD-проверок через
   `console.log`, но без кода, который лектор пишет в эфире.
2. **5 фолбэк-веток** `live-1…live-5` — дельта между ветками и есть live-сценарий.

## Решения (зафиксированы в диалоге)

| Развилка | Решение |
|---|---|
| Объём сессии | `main` + все 5 веток `live-N` с деривацией, бонусами, build на каждой |
| Бейдж стратегии на карточках | **Показывать** (Eager/OnPush); живёт в `.html`, не в декораторе — чтобы `.ts` дословно совпал со слайдом 21 |
| Шаблоны | Отдельные `.html` (дефолт Angular CLI) |
| Порядок сборки | Последовательно по цепочке, build после каждой ветки |
| Коммиты | Агент коммитит по ходу; основные + `[bonus]` в хвостах; Claude-Session трейлер |
| Node / окружение | Node v24.18.0 (`.nvmrc`), pnpm 11.7.0, в контейнере |

## Архитектура приложения (из `task.md`, без изменений)

Дерево: `AppComponent → BooksComponent, UsersComponent`; дети `Users` —
`UserComponent`, `UserPreviewComponent`.

- Каждый компонент — вложенная карточка (рамка `--divider`, отступы = вложенность),
  в шапке: имя класса + бейдж стратегии; крупная кнопка-триггер; инлайн `renderCount()`.
- `renderCount()`: `console.log('ИмяComponent'); return ''` (растущий счётчик в шаблон
  нельзя — NG0100 в dev).
- Zone-режим `main` **явно**: `zone.js` в deps, `"polyfills": ["zone.js"]` в
  `angular.json`, `provideZoneChangeDetection()` в `app.config.ts` (единственный
  нестандартный провайдер, без комментариев «уберём в LIVE 5»).
- Все 5 компонентов: `changeDetection: ChangeDetectionStrategy.Eager`.
- Standalone, signals, `input()`, `@if/@for`; без роутинга/HttpClient/state-менеджеров/
  UI-китов/тестов. Данные — статические массивы.
- `UsersComponent` владеет `user` **обычным полем** (не signal — мутабельность нужна
  ловушке LIVE 2); кнопки «Клик в Users», «Мутировать имя», «Новая ссылка» — уже в `main`.
- `UserComponent`: `user = input.required<User>()` уже в `main`.
- Данные: `User` — Ада, Грейс, Маргарет; книги — 3–4 классические по CS.
  `interface User { id: number; name: string }`.
- Именование: классы с суффиксом `Component`; файлы по новому style guide
  (`users.ts`, `user.ts`, без `.component`).

## Дизайн-система (из `task.md`)

Токены в `styles.css`: `--accent:#6366f1`, `--bg-dark:#0f172a`, `--surface:#1e293b`,
`--text:#e2e8f0`, `--muted:#94a3b8`, `--divider:#334155`. Тёмная тема, высокий контраст,
base ≥ 18px, system-ui/Inter + ui-monospace, чистый CSS.

## Граф веток (фактические точки ветвления)

```
main ●──────────────────────── заготовка (Eager, zone)
     ├─● live-1-default   [bonus: slowComputation] [bonus: mousemove]   (тупик)
     └─● live-2-onpush    core: OnPush в User   [bonus: signal-триггер]
        └─● live-3-ngzone core: fps-counter → runOutsideAngular → zone.run   [bonus: «Где я?»]
           └─● live-4-manual core: ticker → detach/reattach → detectChanges → markForCheck → tick()
              └─● live-5-zoneless prep: снять fps/ticker; core: убрать провайдер+полифилл;
                                  setTimeout-мутация; signal.set   [bonus: pnpm remove zone.js]
```

**Правило родителя:** `live-N` отводится от последнего **не-`[bonus]`** коммита
предыдущей core-ветки. `live-1` и `live-2` — оба от `main` (бонусы live-1 не должны
протечь в live-2).

## Дельты веток (из `task.md`, часть 2)

### `live-1-default` (от `main`) — core = ноль кода
- `[bonus]` `slowComputation()` в шаблоне `UsersComponent`, цикл ~5e7 (подобрать: лаг, не фриз).
- `[bonus]` `(mousemove)` на корневом элементе App → «консоль взрывается».

### `live-2-onpush` (от `main`)
- core: `changeDetection: OnPush` в `UserComponent` (файл = слайд 21).
- `[bonus]`: signal-поле в шаблоне `UserComponent` — легальный триггер OnPush.

### `live-3-ngzone` (от core-tip `live-2`)
- core 1: `fps/fps-counter.ts` — `setInterval(…,16)`, монтируется в App → лог-шторм.
- core 2: обёртка `zone.runOutsideAngular()` (форма слайда 31) → тишина, счётчик замер.
- core 3: `zone.run()` раз в секунду → возврат значения в UI.
- `[bonus]`: кнопка «Где я?» — `NgZone.isInAngularZone()` / `Zone.current.name`.

### `live-4-manual` (от core-tip `live-3`)
- core 1: `ticker/ticker.ts` — поле обновляется интервалом 500 мс, монтируется в App.
- core 2: пауза/старт → `cdr.detach()` / `cdr.reattach()` (форма слайда 36).
- core 3: «Обновить сейчас» → `cdr.detectChanges()`.
- core 4: `markForCheck()` — демо detach/reattach.
- core 5: `inject(ApplicationRef).tick()` (слайд 38).

### `live-5-zoneless` (от core-tip `live-4`)
- prep: снять `<app-fps-counter/>` и `<app-ticker/>` из шаблона App (файлы остаются).
- core 1: удалить `provideZoneChangeDetection()` **и** `zone.js` из polyfills
  (симметрия обязательна — иначе NG0908).
- core 2: кнопка «Мутация в setTimeout» в `UsersComponent` → UI молчит.
- core 3: signal-поле + `set()` из `setTimeout` → точечное обновление.
- `[bonus]`: `pnpm remove zone.js` → показать бандл/Network без zone.js.

## Код-ориентиры со слайдов

`.ts`-файлы live-кода должны дословно совпадать с фрагментами слайдов 13/21/31/36/38
(см. `task.md`, часть 4). Слайд 43 — обратное действие на v22 (удалить провайдер, не набирать код).

## Порядок работы (последовательный)

1. `ng new` (pnpm) → zone-режим → 5 компонентов + данные + стили → **build** → коммит `main`.
2. `live-1` от `main`: 2 × `[bonus]` → build.
3. `live-2` от `main`: core (OnPush) → build → `[bonus]` signal → build.
4. `live-3` от core-tip `live-2`: 3 core → `[bonus]` → build.
5. `live-4` от core-tip `live-3`: 5 core → build.
6. `live-5` от core-tip `live-4`: prep → core → мутация/signal → `[bonus]` → build
   (⚠️ рестарт dev-сервера — правки `angular.json` на лету не применяются).
7. README-runbook на `main` (запуск, карта веток, runbook каждого LIVE с «предсказаниями
   в чат», примечание про двойные логи dev + «Group similar», рестарт для LIVE 5).
8. Финальная verification: `git diff` между ветками + `pnpm build` на каждой.

## Verification (из `task.md`)

- `pnpm build` зелёный на **каждой** ветке.
- `main`: клик в App → 5 логов (dev ×2); клик в User → те же 5; обе мутации обновляют имя.
- `live-2`: клик в App → User не логируется; «Мутировать имя» — замерло; «Новая ссылка» —
  обновилось; клик в User → User→Users→App, Books/Preview молчат.
- `live-3`: до `runOutsideAngular` — шторм ~16 мс; после — тишина, счётчик замер;
  `zone.run()` — раз в секунду; bonus печатает `'angular'`/`'<root>'`.
- `live-4`: detach → лог идёт, шаблон замер; `detectChanges()` → разовая; `markForCheck()`
  при detach — ничего, после reattach — обновился; `tick()` — обновилось всё.
- `live-5`: стартует без ошибок (нет NG0908); мутация в setTimeout молчит; клик обновляет;
  `signal.set()` из setTimeout — точечно; bonus: в сборке нет zone.js.
- Дельты: `git diff main..live-2-onpush` и далее — только шаги runbook; `[bonus]` в хвостах.

## Окружение (тонкость)

Каждая сборочная команда идёт с префиксом
`source /usr/local/share/nvm/nvm.sh && nvm use default` — неинтерактивный Bash иначе
падает на унаследованном Node v20.

## Вне рамок (YAGNI)

Роутинг, HttpClient, state-менеджеры, UI-киты, тесты, «абстракции на вырост»,
закомментированный код и пустые заглушки для будущих LIVE.

## Синхронизация со SPEAKER_NOTES

Выполняется в репозитории презентаций **после** сборки демо (см. `task.md`, финальный
раздел). В этом репозитории не делается.
