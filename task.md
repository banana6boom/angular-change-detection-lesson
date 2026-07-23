# Демо-приложение для вебинара «Change Detection» — бриф для агента

> **Самодостаточный бриф для агента в отдельном репозитории** (жанр и соглашения — как в `otus-guards-resolvers-demo-brief.md`). Содержит всё нужное для сборки демо без доступа к презентации: состав заготовки `main`, точные дельты фолбэк-веток, дословный код со слайдов и требования к внешнему виду. Раздел «Синхронизация со SPEAKER_NOTES» — обратная задача в репозитории презентаций, выполняется после сборки демо.

## Context

Вебинар `otus-change-detection` (Slidev, ~95 мин, 51 слайд) содержит **5 LIVE-блоков** — слайды 18, 26, 32, 39, 45. Runbook каждого — в `presentations/otus-change-detection/SPEAKER_NOTES.md`. Демо-приложение живёт в отдельном репозитории и служит двум целям:

1. **Заготовка для живого кодинга** — ветка `main`: готовый стенд с деревом компонентов и визуальным счётчиком CD-проверок, но без кода, который пишется в эфире.
2. **Фолбэк-ветки** — имена уже зафиксированы в SPEAKER_NOTES: `live-1-default`, `live-2-onpush`, `live-3-ngzone`, `live-4-manual`, `live-5-zoneless`. Ценность демо — в дельте между ветками: дельта и есть live-сценарий.

**Стенд.** Один общий на все пять LIVE: дерево `AppComponent → BooksComponent, UsersComponent`; у `UsersComponent` дети — `UserComponent`, `UserPreviewComponent` (дословно как на ComponentTree слайдов 16/17/23/24). В шаблоне каждого компонента — вызов `renderCount()` с `console.log(имя компонента)`: консоль браузера — визуальный счётчик проверок и полноправная часть «сцены».

**Легенда.** «Приложение с прошлого занятия» — легаси-проект после `ng update`: явный `Eager` в декораторах, zone.js на месте. Это не костыль, а сюжетный ход: слайды 13 и 21 прямо говорят «явную строку пишут в легаси-проектах».

**Соглашения семейства демо** (как в routing/guards/http-client):
- Angular 22, standalone, signals, `input()`, `@if/@for`; **pnpm** (`ng new --package-manager pnpm`).
- Никаких `any`-кастов; без state-менеджеров, UI-китов, тестов, «абстракций на вырост».
- Отличие от guards-демо: **ни роутинга, ни HttpClient** — не тема урока, а HTTP добавил бы шумовые микрозадачи в логи CD. Данные — статические массивы в коде.

## Ключевое техническое решение: zone-режим на Angular 22

На v22 zoneless — режим по умолчанию (стабилен с 20.2, дефолт с 21), OnPush — дефолтная стратегия. Но LIVE 1–4 требуют zone-поведения и Eager. Поэтому:

- `main` **явно** включает зону: `zone.js` в dependencies, `"polyfills": ["zone.js"]` в `angular.json`, `provideZoneChangeDetection()` в `app.config.ts` — единственный нестандартный провайдер. Комментариев вида «уберём в LIVE 5» не писать (забегание вперёд).
- Все 5 компонентов явно ставят `changeDetection: ChangeDetectionStrategy.Eager`.
- LIVE 5 удаляет **и провайдер, и полифилл** — если убрать только полифилл, оставив провайдер, приложение упадёт при бутстрапе (NG0908: zone-CD сконфигурирован, zone.js не загружен). Текущий runbook LIVE 5 («провайдер не нужен») фактически неверен — правка зафиксирована в разделе «Синхронизация со SPEAKER_NOTES».

## Решения (развилки)

| Развилка | Решение |
|---|---|
| Имя репо | `otus-change-detection-demo` |
| Zone-режим `main` | polyfill + пакет + `provideZoneChangeDetection()` — см. раздел выше |
| Стратегия в `main` | `Eager` явно во всех компонентах — лектор показывает строку в LIVE 1, шаг 1 |
| Модель веток | Накопительные, но следующая ветка отводится от последнего **основного** коммита предыдущей; `[bonus]`-коммиты — только в хвосте своей ветки. Так mousemove/тяжёлый цикл LIVE 1 не протекают в LIVE 2+ |
| `live-2-onpush` | Отводится **от `main`**: core-дельта LIVE 1 — ноль кода (шаги 2–3 — клики), вся ветка `live-1-default` состоит из бонусов |
| `renderCount()` | Инлайн-метод в каждом компоненте (~4 строки), не shared-утилита: на проекторе механизм виден в самом файле. Возвращает `''` — счётчик в шаблон возвращать нельзя (NG0100 в dev-режиме) |
| Счётчик визуально | Консоль DevTools с «Group similar»: одинаковые логи схлопываются в `×N`. В README — примечание про двойные логи dev-режима |
| Кнопки мутации | «Мутировать имя» / «Новая ссылка» в `UsersComponent` — **уже в `main`**: нужны LIVE 2 (шаги 3–4) и LIVE 5; в LIVE 1 обе обновляют UI — будущий контраст с ловушкой OnPush |
| Input `UserComponent` | `user = input.required<User>()` уже в `main` — LIVE 2 добавляет ровно одну строку `changeDetection`, приводя файл дословно к слайду 21 |
| FPS-счётчик, тикер | В `main` их **нет** — пишутся вживую в LIVE 3/4 (правило «никаких забеганий вперёд»: ни файлов, ни закомментированного кода, ни пустых заглушек) |
| Данные | `User` — Ада, Грейс, Маргарет (преемственность с routing/guards-демо); книги — 3–4 классические по CS. `interface User { id: number; name: string }` |
| Именование | Классы с суффиксом `Component` (как на слайдах), файлы по новому style guide: `users.ts`, `user.ts`, без суффикса `.component` |

## Часть 1. Заготовка — ветка `main`

```
src/app/
  app.config.ts        # provideZoneChangeDetection() — единственный провайдер
  app.ts               # AppComponent: шапка «Change Detection Demo», кнопка
                       #   «Клик в App», renderCount(); <app-books/> + <app-users/>
  books/books.ts       # BooksComponent: список книг, кнопка «Клик в Books», renderCount()
  users/users.ts       # UsersComponent: владеет объектом user (ОБЫЧНОЕ поле, не signal —
                       #   мутабельность нужна ловушке LIVE 2); кнопки «Клик в Users»,
                       #   «Мутировать имя», «Новая ссылка»;
                       #   <app-user [user]="user"/> + <app-user-preview/>; renderCount()
  users/user.ts        # UserComponent: селектор app-user, user = input.required<User>(),
                       #   кнопка «Клик в User», renderCount()
  users/user-preview.ts # UserPreviewComponent: компактная карточка, renderCount()
  shared/user.model.ts # interface User { id: number; name: string }
angular.json           # "polyfills": ["zone.js"] — CLI v22 сам не добавит, проверить явно
package.json           # zone.js в dependencies (pnpm add zone.js)
```

Во всех пяти декораторах — `changeDetection: ChangeDetectionStrategy.Eager`.

Механика счётчика (одинакова везде, меняется только имя):

```ts
protected renderCount(): string {
  console.log('BooksComponent');
  return ''; // рендерит пусто: возвращать растущий счётчик нельзя — NG0100
}
```

Каждый компонент — визуально вложенная карточка с крупным именем класса в шапке, чтобы зал сопоставлял экран с деревом ComponentTree со слайдов. Кнопки-триггеры крупные — по ним кликают десятки раз.

## Часть 2. Ветки `live-N`

Правило деривации: `live-N` отводится от последнего **основного** коммита `live-(N-1)`; бонус-коммиты помечаются `[bonus]` в сообщении и живут только в хвосте своей ветки.

### `live-1-default` (от `main`) — LIVE 1, слайд 18
Core-дельта — ноль кода (клики по готовому стенду), ветка состоит только из бонусов:
- `[bonus]` тяжёлая функция в шаблоне `UsersComponent` — `slowComputation()` с циклом (~1e8 итераций, подобрать под машину лектора: лаг заметен, не фриз) → интерфейс лагает при каждом чихе (шаг 4 runbook).
- `[bonus]` `(mousemove)`-обработчик на корневом элементе App → «консоль взрывается» (шаг 5).

### `live-2-onpush` (от `main`) — LIVE 2, слайд 26
- core: `changeDetection: ChangeDetectionStrategy.OnPush` в `UserComponent` — файл становится дословно слайдом 21.
- `[bonus]` (шаг 6): поле-signal в шаблоне `UserComponent` — «легальный» триггер OnPush.

### `live-3-ngzone` (от core-tip `live-2`) — LIVE 3, слайд 32
- core 1: `fps/fps-counter.ts` — счётчик кадров на `setInterval(..., 16)`, монтируется в App → лог-шторм каждые 16 мс.
- core 2: обёртка в `zone.runOutsideAngular()` (форма — слайд 31) → логи затихли, счётчик в шаблоне замер.
- core 3: `zone.run()` раз в секунду — возврат значения в UI.
- `[bonus]`: кнопка «Где я?» — `NgZone.isInAngularZone()` и `Zone.current.name` из обоих контекстов (`'angular'` / `'<root>'`).

### `live-4-manual` (от core-tip `live-3`) — LIVE 4, слайд 39
- core 1: `ticker/ticker.ts` — поле обновляется интервалом 500 мс, монтируется в App.
- core 2: кнопка пауза/старт → `cdr.detach()` / `cdr.reattach()` (форма `setPaused` со слайда 36).
- core 3: кнопка «Обновить сейчас» → `cdr.detectChanges()`.
- core 4: кнопка `markForCheck()` — демо «при detach сам по себе не перерисовал; после reattach проверился в ближайшем цикле».
- core 5: кнопка/сниппет `inject(ApplicationRef).tick()` (слайд 38). В эфире шаг под клапаном точки B, но коммит основной — клапан режет показ, не ветку.

### `live-5-zoneless` (от core-tip `live-4`) — LIVE 5, слайд 45
- prep-коммит: снять `<app-fps-counter/>` и `<app-ticker/>` из шаблона App (файлы остаются) — в zoneless `NgZone` — noop, оба виджета замерли бы и засорили сцену; стенд возвращается к виду LIVE 1/2.
- core 1: удалить `provideZoneChangeDetection()` из `app.config.ts` **и** `zone.js` из `polyfills` (симметрия обязательна — иначе NG0908).
- core 2: кнопка «Мутация в setTimeout» в `UsersComponent` (обёртка над готовой мутацией) → UI молчит, логов нет (шаг 2).
- core 3: поле-signal + `set()` из того же `setTimeout` → обновилось точечно (шаг 4). Signal набирается заново, хотя похожий был в `[bonus]` live-2, — осознанный повтор: бонусы не наследуются. Шаг 3 runbook (клик по кнопке) кода не требует.
- `[bonus]`: `pnpm remove zone.js` → повод показать бандл/Network без zone.js (шаг 5).

## Часть 3. Внешний вид

Стартовая дизайн-система семейства демо (routing/guards/http-client):

- Токены в `styles.css`: `--accent: #6366f1` (indigo), `--bg-dark: #0f172a`, `--surface: #1e293b`, `--text: #e2e8f0`, `--muted: #94a3b8`, `--divider: #334155`.
- Тёмная тема, высокий контраст, base ≥ 18px («на проекторе»); шрифты system-ui/Inter, ui-monospace для кода; чистый CSS без UI-китов.
- Специфика этого демо: вложенные карточки-компоненты с видимыми рамками (граница `--divider`, вложенность читается отступами), имя класса — в шапке карточки; кнопки крупные.

## Часть 4. Код-ориентиры со слайдов

Live-код должен совпадать с тем, что зал видел на слайдах за минуты до этого. Шесть фрагментов:

**Слайд 13 — enum стратегий** (API-справка, ориентир для строки `Eager` в `main`):

```ts
export enum ChangeDetectionStrategy {
  /** Проверять по требованию: markForCheck, изменение сигнала
   *  в шаблоне, явный запуск. Включён по умолчанию */
  OnPush,
  /** Проверять компонент всякий раз, когда до него
   *  доходит обход дерева */
  Eager,
  /** @deprecated Эквивалент Eager, будет удалён */
  Default,
}
```

**Слайд 21 — целевой вид `UserComponent` после LIVE 2** (сверка «один в один»; в демо шаблон богаче — карточка + renderCount, но селектор, стратегия и input дословно эти):

```ts
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-user',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h3>{{ user().name }}</h3>`,
})
export class UserComponent {
  // сигнальный input: новая ссылка = причина для проверки
  user = input.required<User>();
}
```

**Слайд 31 — форма кода LIVE 3** (в демо имена свои: `FpsCounterComponent`, но паттерн этот):

```ts
export class ChartComponent {
  private readonly zone = inject(NgZone);

  startAnimation(): void {
    // частые тики не должны запускать change detection
    this.zone.runOutsideAngular(() => {
      setInterval(() => this.drawFrame(), 16);
    });
  }

  onDataReady(data: ChartData): void {
    // вернулись в зону — Angular узнает об изменении
    this.zone.run(() => (this.data = data));
  }
}
```

**Слайд 36 — форма кода LIVE 4**:

```ts
export class StockTickerComponent {
  private readonly cdr = inject(ChangeDetectorRef);

  setPaused(paused: boolean): void {
    if (paused) this.cdr.detach(); // исключить view из проверок
    else this.cdr.reattach(); // вернуть view в дерево проверок
  }

  refresh(): void {
    this.cdr.detectChanges(); // проверить сейчас
  }

  markDirty(): void {
    this.cdr.markForCheck(); // пометить путь до корня
  }
}
```

**Слайд 38 — финал LIVE 4**:

```ts
// ручной прогон всего приложения — например, после runOutsideAngular
inject(ApplicationRef).tick();
```

**Слайд 43 — включение zoneless.** ⚠️ Слайд показывает путь «до v21» (добавить `provideZonelessChangeDetection`). На v22-стенде живое действие обратное — **удалить** `provideZoneChangeDetection()` и полифилл; это соответствует устной части слайда про существующие приложения («сначала убедиться, что нигде не остался provideZoneChangeDetection»). Агент не должен «набирать код со слайда» в LIVE 5.

## Часть 5. README — runbook лектора

1. Запуск: `pnpm install && pnpm start` (порт 4200). Подготовка сцены: консоль DevTools на виду, включён «Group similar».
2. Карта веток таблицей + правило деривации (`live-2` — от `main`; бонусы в хвостах веток).
3. Runbook каждого LIVE со сниппетами и «предсказаниями в чат»: LIVE 1 — «сколько логов даст один клик?»; LIVE 2 — «обновится ли имя после мутации?»; LIVE 3 — «что станет с логами после runOutsideAngular?»; LIVE 4 — «перерисует ли markForCheck при detach?»; LIVE 5 — «обновится ли UI после мутации в setTimeout?».
4. Фолбэк: `git checkout live-N-…` (+ `git stash` для брошенного live-кода). **Для LIVE 5 обязателен рестарт dev-сервера** — правки `angular.json` на лету не применяются; выделить отдельно.
5. Примечание: dev-режим гоняет проверку дважды (verify-проход) — логов ×2, это норма.
6. Сброс после репетиции: `git checkout main`, `git stash drop` при необходимости.

## Verification

- `pnpm build` — зелёная на **каждой** ветке.
- `main`: клик в App → 5 логов (по одному на компонент; в dev ×2); клик в User → те же 5 («цена Eager»); обе кнопки мутации обновляют имя на экране.
- `live-2-onpush`: клик в App → `UserComponent` не логируется; «Мутировать имя» — имя замерло; «Новая ссылка» — обновилось; клик в User → логи User → Users → App (путь до корня), Books и Preview молчат.
- `live-3-ngzone`: до `runOutsideAngular` — лог-шторм каждые ~16 мс; после — тишина, счётчик в шаблоне замер; с `zone.run()` — обновление раз в секунду; `[bonus]` печатает `'angular'` / `'<root>'`.
- `live-4-manual`: detach → лог идёт, шаблон замер; `detectChanges()` → разовая перерисовка; `markForCheck()` при detach — ничего, после reattach — обновился; `tick()` — обновилось всё.
- `live-5-zoneless`: приложение **стартует без ошибок** (проверка симметрии удаления — нет NG0908); мутация в setTimeout молчит; клик обновляет; `signal.set()` из setTimeout обновляет точечно; `[bonus]`: в выводе сборки нет zone.js.
- Дельты: `git diff main..live-2-onpush` и далее по цепочке — в дельте только шаги соответствующего runbook'а; `git log` каждой ветки — `[bonus]` только в хвосте.

## Синхронизация со SPEAKER_NOTES (в этом репо, после сборки демо)

Файл `presentations/otus-change-detection/SPEAKER_NOTES.md`:

1. **LIVE 5, шаг 1 — критично:** заменить «убрать zone.js из polyfills … (стенд на v22 — провайдер не нужен)» на «убрать `provideZoneChangeDetection()` из app.config.ts И `zone.js` из polyfills, перезапустить dev-server» — иначе NG0908; связать со слайдом 43.
2. **LIVE 5 — новый пред-шаг:** FPS-счётчик и тикер сняты со сцены prep-коммитом ветки; опциональная реплика «NgZone в zoneless — noop» (перекликается со слайдом 46 про совместимость).
3. **LIVE 2, шаги 3–4:** кнопки мутации/замены уже в заготовке — переформулировать в «нажать кнопку»; вживую набирается только строка OnPush (и бонус шага 6).
4. **LIVE 1, шаг 1:** сослаться на репо `otus-change-detection-demo`, ветку `main`; зафиксировать, что `live-1-default` содержит только бонус-коммиты (core LIVE 1 = `main`).
5. **Примечание к LIVE 1:** двойные логи dev-режима + приём «Group similar ×N» как визуальный счётчик.
6. **Карта веток:** пять имён + правило «следующая ветка — от последнего основного коммита предыдущей».

## Открытые вопросы для агента (не блокирующие)

- Бейдж стратегии (Eager/OnPush) на карточках компонентов: эффектно, но это ручная строка, которую легко забыть обновить в LIVE 2, — на усмотрение.
- Величина цикла `slowComputation` — подобрать по факту на машине лектора.
- Prettier/ESLint, инлайн-шаблоны vs отдельные html — дефолты Angular CLI.
