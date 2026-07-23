# Change Detection Demo — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Собрать демо-стенд Angular 22 для вебинара «Change Detection» — заготовку `main` и 5 фолбэк-веток `live-N`, где дельта между ветками = live-сценарий.

**Architecture:** Standalone-дерево `AppComponent → BooksComponent, UsersComponent(→ UserComponent, UserPreviewComponent)`. Каждый компонент — карточка с инлайн `renderCount()` (`console.log` → `''`), консоль браузера = визуальный счётчик CD-проверок. `main` намеренно возвращает legacy-поведение v22: явный zone.js + `provideZoneChangeDetection()` + `Eager` во всех компонентах. Ветки строятся последовательно, точки деривации — по графу (см. спецификацию).

**Tech Stack:** Angular 22, standalone, signals, `input()`, `@if/@for`, pnpm, zone.js (явно), чистый CSS. Без роутинга/HTTP/state/UI-китов/тестов.

## Global Constraints

- Angular 22, standalone, signals, `input()`, `@if/@for`; пакетный менеджер **pnpm**.
- Node v24.18.0 (`.nvmrc`). Каждая Bash-команда с префиксом: `source /usr/local/share/nvm/nvm.sh && nvm use default`.
- **Тесты не пишутся** (явное требование брифа). «Проверка» задачи = `pnpm build` зелёный и/или ручная проверка поведения по критериям.
- Никаких `any`-кастов; без state-менеджеров, UI-китов, «абстракций на вырост».
- Ни роутинга, ни HttpClient. Данные — статические массивы в коде.
- Классы с суффиксом `Component`; файлы без суффикса `.component` (`users.ts`, `user.ts`).
- `renderCount()` возвращает `''` (не растущий счётчик — иначе NG0100). Инлайн в каждом компоненте, не shared-утилита.
- **Никаких забеганий вперёд:** ни файлов, ни закомментированного кода, ни пустых заглушек для будущих LIVE.
- Бейдж стратегии — в `.html`-шаблоне, НЕ в декораторе (чтобы `.ts` дословно совпал со слайдом 21).
- Дизайн-токены: `--accent:#6366f1`, `--bg-dark:#0f172a`, `--surface:#1e293b`, `--text:#e2e8f0`, `--muted:#94a3b8`, `--divider:#334155`. Тёмная тема, base ≥18px.
- Каждый commit заканчивается: `Claude-Session: https://claude.ai/code/session_01FVupRDZQ2fLGYdYW9vBHEc`
- **Правило родителя веток:** `live-N` отводится от последнего **не-`[bonus]`** коммита предыдущей core-ветки. `live-1` и `live-2` — оба от `main`.

---

## File Structure (после `main`)

```
src/
  main.ts                    # bootstrapApplication(AppComponent, appConfig)
  index.html
  styles.css                 # дизайн-токены + классы карточек/кнопок
  app/
    app.config.ts            # provideZoneChangeDetection() — единственный провайдер
    app.ts / app.html        # AppComponent: шапка, «Клик в App», renderCount(); <app-books/><app-users/>
    books/books.ts / books.html   # BooksComponent
    users/users.ts / users.html   # UsersComponent: user (обычное поле), 3 кнопки, <app-user/><app-user-preview/>
    users/user.ts / user.html     # UserComponent: input.required<User>()
    users/user-preview.ts / user-preview.html  # UserPreviewComponent
    shared/user.model.ts     # interface User { id: number; name: string }
    shared/books.data.ts     # массив книг
angular.json                 # "polyfills": ["zone.js"]
.nvmrc, package.json
```

Ветки добавляют файлы: `live-3` → `fps/fps-counter.ts`; `live-4` → `ticker/ticker.ts`.

---

## Task 1: Scaffold + zone-режим

**Files:** весь каркас `ng new`; Modify `angular.json`, `src/app/app.config.ts`, `package.json`.

**Interfaces:**
- Produces: рабочий Angular 22 проект на pnpm с явным zone.js; `pnpm build` зелёный.

- [ ] **Step 1: Scaffold**

```bash
source /usr/local/share/nvm/nvm.sh && nvm use default
cd /workspaces
# ng new создаёт подпапку; собираем во временную и переносим содержимое в текущий репо
npx -y @angular/cli@22 new otus-change-detection-demo \
  --package-manager pnpm --style css --ssr false --routing false \
  --skip-git --directory /tmp/cd-scaffold
```
Затем перенести содержимое `/tmp/cd-scaffold` в `/workspaces/angular-change-detection-lesson` (кроме `.git`), сохранив уже существующие `task.md`, `docs/`, `.devcontainer/`, `.nvmrc`.

- [ ] **Step 2: Добавить zone.js**

```bash
source /usr/local/share/nvm/nvm.sh && nvm use default
cd /workspaces/angular-change-detection-lesson
pnpm add zone.js
```

- [ ] **Step 3: polyfill в `angular.json`**

В `architect.build.options` добавить: `"polyfills": ["zone.js"]` (CLI v22 сам не добавит — проверить явно).

- [ ] **Step 4: провайдер в `app.config.ts`**

```ts
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [provideZoneChangeDetection()],
};
```
(Убрать сгенерированные CLI провайдеры zoneless/router, если есть. Единственный провайдер — `provideZoneChangeDetection()`.)

- [ ] **Step 5: Проверка build**

Run: `source /usr/local/share/nvm/nvm.sh && nvm use default && pnpm build`
Expected: сборка зелёная, без ошибок.

- [ ] **Step 6: Commit** (в конце Task с компонентами — Task 1 и 2 коммитятся вместе как первый коммит `main`, см. Task 2 Step-commit).

---

## Task 2: 5 компонентов + данные + стили (заготовка `main`)

**Files:** Create все `.ts`/`.html` из File Structure; `shared/user.model.ts`, `shared/books.data.ts`; Modify `styles.css`.

**Interfaces:**
- Consumes: каркас Task 1.
- Produces: `User` (`{id:number; name:string}`), `BOOKS` массив; дерево из 5 компонентов с `renderCount()` и бейджем стратегии; `main` build зелёный.

- [ ] **Step 1: модель и данные**

`src/app/shared/user.model.ts`:
```ts
export interface User {
  id: number;
  name: string;
}
```
`src/app/shared/books.data.ts`:
```ts
export interface Book {
  id: number;
  title: string;
  author: string;
}

export const BOOKS: Book[] = [
  { id: 1, title: 'Структура и интерпретация компьютерных программ', author: 'Абельсон, Сассман' },
  { id: 2, title: 'Искусство программирования', author: 'Дональд Кнут' },
  { id: 3, title: 'Введение в алгоритмы', author: 'Кормен и др.' },
  { id: 4, title: 'Мифический человеко-месяц', author: 'Фредерик Брукс' },
];
```

- [ ] **Step 2: UserPreviewComponent** (лист дерева, самый простой — начинаем снизу)

`src/app/users/user-preview.ts`:
```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-user-preview',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './user-preview.html',
})
export class UserPreviewComponent {
  protected renderCount(): string {
    console.log('UserPreviewComponent');
    return ''; // рендерит пусто: возвращать растущий счётчик нельзя — NG0100
  }
}
```
`src/app/users/user-preview.html`:
```html
<section class="card card--preview">
  <header class="card__head">
    <span class="card__name">UserPreviewComponent</span>
    <span class="badge badge--eager">Eager</span>
  </header>
  <p class="card__hint">компактная карточка-превью</p>
  {{ renderCount() }}
</section>
```

- [ ] **Step 3: UserComponent** (`input.required<User>()`, дословно приближен к слайду 21)

`src/app/users/user.ts`:
```ts
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { User } from '../shared/user.model';

@Component({
  selector: 'app-user',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './user.html',
})
export class UserComponent {
  user = input.required<User>();

  protected renderCount(): string {
    console.log('UserComponent');
    return '';
  }
}
```
`src/app/users/user.html`:
```html
<section class="card card--user">
  <header class="card__head">
    <span class="card__name">UserComponent</span>
    <span class="badge badge--eager">Eager</span>
  </header>
  <h3 class="card__title">{{ user().name }}</h3>
  <button class="btn" type="button" (click)="renderCount()">Клик в User</button>
  {{ renderCount() }}
</section>
```

- [ ] **Step 4: UsersComponent** (владеет `user` ОБЫЧНЫМ полем; 3 кнопки; дети)

`src/app/users/users.ts`:
```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { User } from '../shared/user.model';
import { UserComponent } from './user';
import { UserPreviewComponent } from './user-preview';

@Component({
  selector: 'app-users',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './users.html',
  imports: [UserComponent, UserPreviewComponent],
})
export class UsersComponent {
  // обычное поле, не signal: мутабельность нужна ловушке OnPush (LIVE 2)
  protected user: User = { id: 1, name: 'Ада' };

  private readonly names = ['Ада', 'Грейс', 'Маргарет'];
  private cursor = 0;

  protected mutateName(): void {
    // мутация того же объекта: ссылка не меняется
    this.cursor = (this.cursor + 1) % this.names.length;
    this.user.name = this.names[this.cursor];
  }

  protected newReference(): void {
    // новый объект: ссылка меняется
    this.cursor = (this.cursor + 1) % this.names.length;
    this.user = { id: this.user.id + 1, name: this.names[this.cursor] };
  }

  protected renderCount(): string {
    console.log('UsersComponent');
    return '';
  }
}
```
`src/app/users/users.html`:
```html
<section class="card card--users">
  <header class="card__head">
    <span class="card__name">UsersComponent</span>
    <span class="badge badge--eager">Eager</span>
  </header>
  <div class="card__actions">
    <button class="btn" type="button" (click)="renderCount()">Клик в Users</button>
    <button class="btn" type="button" (click)="mutateName()">Мутировать имя</button>
    <button class="btn" type="button" (click)="newReference()">Новая ссылка</button>
  </div>
  <div class="card__children">
    <app-user [user]="user" />
    <app-user-preview />
  </div>
  {{ renderCount() }}
</section>
```

- [ ] **Step 5: BooksComponent**

`src/app/books/books.ts`:
```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Book, BOOKS } from '../shared/books.data';

@Component({
  selector: 'app-books',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './books.html',
})
export class BooksComponent {
  protected readonly books: Book[] = BOOKS;

  protected renderCount(): string {
    console.log('BooksComponent');
    return '';
  }
}
```
`src/app/books/books.html`:
```html
<section class="card card--books">
  <header class="card__head">
    <span class="card__name">BooksComponent</span>
    <span class="badge badge--eager">Eager</span>
  </header>
  <ul class="book-list">
    @for (book of books; track book.id) {
      <li><b>{{ book.title }}</b> — {{ book.author }}</li>
    }
  </ul>
  <button class="btn" type="button" (click)="renderCount()">Клик в Books</button>
  {{ renderCount() }}
</section>
```

- [ ] **Step 6: AppComponent**

`src/app/app.ts`:
```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BooksComponent } from './books/books';
import { UsersComponent } from './users/users';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './app.html',
  imports: [BooksComponent, UsersComponent],
})
export class AppComponent {
  protected renderCount(): string {
    console.log('AppComponent');
    return '';
  }
}
```
`src/app/app.html`:
```html
<main class="app">
  <header class="app__head">
    <h1>Change Detection Demo</h1>
    <span class="badge badge--eager">Eager</span>
  </header>
  <button class="btn btn--primary" type="button" (click)="renderCount()">Клик в App</button>
  <div class="app__tree card card--app">
    <header class="card__head">
      <span class="card__name">AppComponent</span>
    </header>
    <app-books />
    <app-users />
  </div>
  {{ renderCount() }}
</main>
```

- [ ] **Step 7: стили** — записать `src/styles.css` с токенами, карточками (рамка `--divider`, вложенность отступами), крупными кнопками, base ≥18px, тёмной темой, `.badge--eager`/`.badge--onpush`.

- [ ] **Step 8: Проверка build**

Run: `source /usr/local/share/nvm/nvm.sh && nvm use default && pnpm build`
Expected: зелёная сборка.

- [ ] **Step 9: Ручная проверка поведения** (`pnpm start`, консоль с «Group similar»):
  - клик в App → 5 логов (в dev ×2), клик в User → те же 5 («цена Eager»);
  - «Мутировать имя» И «Новая ссылка» — обе обновляют имя на экране (в Eager обе работают).

- [ ] **Step 10: Commit `main`**

```bash
git add -A
git commit -m "feat: заготовка main — дерево компонентов, zone-режим, Eager

Пять standalone-компонентов с renderCount() (console.log → ''), явный
zone.js + provideZoneChangeDetection(), changeDetection: Eager везде.
Заготовка для живого кодинга; live-код пишется в ветках live-N.

Claude-Session: https://claude.ai/code/session_01FVupRDZQ2fLGYdYW9vBHEc"
```

---

## Task 3: README-runbook (на `main`)

**Files:** Create `README.md`.

- [ ] **Step 1:** записать README по `task.md` часть 5: запуск (`pnpm install && pnpm start`, порт 4200, консоль + «Group similar»); карта веток таблицей + правило деривации; runbook каждого LIVE со сниппетами и «предсказаниями в чат»; фолбэк `git checkout live-N` (+ `git stash`), **для LIVE 5 обязателен рестарт dev-сервера**; примечание про двойные логи dev-режима (×2); сброс после репетиции.

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: README-runbook лектора

Карта веток, runbook каждого LIVE с предсказаниями в чат, примечания
про двойные логи dev и рестарт dev-сервера для LIVE 5.

Claude-Session: https://claude.ai/code/session_01FVupRDZQ2fLGYdYW9vBHEc"
```

> **Точка ветвления:** отсюда `live-1` и `live-2` отводятся от `main`. README/docs на `main` есть у всех веток (они потомки `main`).

---

## Task 4: `live-1-default` (от `main`) — только бонусы

**Files:** Modify `users/users.ts` + `users.html` (slowComputation); `app.ts` + `app.html` (mousemove).

- [ ] **Step 1: ветка**

```bash
git checkout main && git checkout -b live-1-default
```

- [ ] **Step 2: `[bonus]` slowComputation** — в `UsersComponent`:
```ts
  protected slowComputation(): string {
    // тяжёлый цикл в шаблоне: гоняется на каждой CD-проверке → интерфейс лагает
    let acc = 0;
    for (let i = 0; i < 5e7; i++) { acc += i % 3; }
    return ''; // подобрать 5e7 под машину лектора: лаг заметен, не фриз
  }
```
В `users.html` добавить `{{ slowComputation() }}` рядом с `{{ renderCount() }}`.

- [ ] **Step 3: build + commit**
```bash
source /usr/local/share/nvm/nvm.sh && nvm use default && pnpm build
git add -A
git commit -m "[bonus] тяжёлый slowComputation в шаблоне Users → лаг при каждой CD

Claude-Session: https://claude.ai/code/session_01FVupRDZQ2fLGYdYW9vBHEc"
```

- [ ] **Step 4: `[bonus]` mousemove** — в `AppComponent` шаблоне корневой `<main>` получает `(mousemove)="renderCount()"` (или отдельный `onMove()` с `console.log('mousemove')`) → «консоль взрывается». Добавить обработчик `onMove()`:
```ts
  protected onMove(): void {
    console.log('mousemove → App CD');
  }
```
В `app.html`: `<main class="app" (mousemove)="onMove()">`.

- [ ] **Step 5: build + commit**
```bash
source /usr/local/share/nvm/nvm.sh && nvm use default && pnpm build
git add -A
git commit -m "[bonus] mousemove на корне App → CD на каждое движение мыши

Claude-Session: https://claude.ai/code/session_01FVupRDZQ2fLGYdYW9vBHEc"
```

---

## Task 5: `live-2-onpush` (от `main`)

**Files:** Modify `users/user.ts` + `user.html` (OnPush + бейдж); bonus — signal-поле.

- [ ] **Step 1: ветка от `main`**
```bash
git checkout main && git checkout -b live-2-onpush
```

- [ ] **Step 2: core — OnPush в UserComponent** — в `user.ts` заменить `Eager` на:
```ts
  changeDetection: ChangeDetectionStrategy.OnPush,
```
В `user.html` бейдж `badge--eager`→`badge--onpush`, текст `OnPush`.

- [ ] **Step 3: build + ручная проверка**
Run: `pnpm build`. Поведение: клик в App → User НЕ логируется; «Мутировать имя» → имя замерло; «Новая ссылка» → обновилось; клик в User → логи User→Users→App (путь до корня), Books/Preview молчат.

- [ ] **Step 4: commit (core)**
```bash
git add -A
git commit -m "feat: OnPush в UserComponent — ловушка мутации vs новой ссылки

Claude-Session: https://claude.ai/code/session_01FVupRDZQ2fLGYdYW9vBHEc"
```

- [ ] **Step 5: `[bonus]` signal-триггер** — в `UserComponent` добавить `protected readonly hits = signal(0);` и кнопку в `user.html`, инкрементящую `hits.set(hits()+1)`, с выводом `{{ hits() }}` — «легальный» триггер OnPush (изменение сигнала в шаблоне).

- [ ] **Step 6: build + commit**
```bash
source /usr/local/share/nvm/nvm.sh && nvm use default && pnpm build
git add -A
git commit -m "[bonus] signal в UserComponent — легальный триггер OnPush

Claude-Session: https://claude.ai/code/session_01FVupRDZQ2fLGYdYW9vBHEc"
```

---

## Task 6: `live-3-ngzone` (от core-tip `live-2` = коммит Step 4 Task 5)

**Files:** Create `fps/fps-counter.ts` + `.html`; Modify `app.ts`/`app.html` (монтаж).

- [ ] **Step 1: ветка от core-tip live-2**
```bash
# core-tip = коммит "feat: OnPush...", НЕ bonus
git checkout live-2-onpush~1 -b live-3-ngzone   # ~1 отбрасывает bonus-коммит
```
(Проверить `git log --oneline -1`: HEAD должен быть на «feat: OnPush…», не на `[bonus]`.)

- [ ] **Step 2: core 1 — FpsCounterComponent** со `setInterval(…,16)` в конструкторе/`ngOnInit`, поле `fps`/`frames`, лог каждый тик; смонтировать `<app-fps-counter/>` в App → лог-шторм ~16 мс. Commit `feat: fps-counter — setInterval 16мс → лог-шторм`.

- [ ] **Step 3: core 2 — runOutsideAngular** обернуть `setInterval` в `this.zone.runOutsideAngular(() => …)` (форма слайда 31, `inject(NgZone)`) → логи затихли, счётчик в шаблоне замер. build + commit `feat: runOutsideAngular — тишина, счётчик замер`.

- [ ] **Step 4: core 3 — zone.run** раз в секунду `this.zone.run(() => this.fps = …)` → возврат значения в UI. build + commit `feat: zone.run раз в секунду — возврат в UI`.

- [ ] **Step 5: `[bonus]` «Где я?»** — кнопка печатает `NgZone.isInAngularZone()` и `Zone.current.name` из обоих контекстов (`'angular'`/`'<root>'`). build + commit `[bonus] кнопка «Где я?» — контекст зоны`.

(Каждый core-шаг: `source … && pnpm build` перед коммитом.)

---

## Task 7: `live-4-manual` (от core-tip `live-3` = коммит Step 4 Task 6)

**Files:** Create `ticker/ticker.ts` + `.html`; Modify `app.ts`/`app.html`.

- [ ] **Step 1: ветка от core-tip live-3**
```bash
git checkout live-3-ngzone~1 -b live-4-manual   # ~1 отбрасывает [bonus] «Где я?»
```
(Проверить: HEAD на «feat: zone.run…».)

- [ ] **Step 2: core 1 — TickerComponent** поле обновляется `setInterval(…,500)`, смонтировать `<app-ticker/>` в App. build + commit.
- [ ] **Step 3: core 2 — detach/reattach** кнопка пауза/старт → `cdr.detach()`/`cdr.reattach()` (форма слайда 36, `inject(ChangeDetectorRef)`). build + commit.
- [ ] **Step 4: core 3 — detectChanges** кнопка «Обновить сейчас» → `cdr.detectChanges()`. build + commit.
- [ ] **Step 5: core 4 — markForCheck** кнопка `cdr.markForCheck()` — демо «при detach сам не перерисовал; после reattach проверился». build + commit.
- [ ] **Step 6: core 5 — ApplicationRef.tick()** кнопка/сниппет `inject(ApplicationRef).tick()` (слайд 38). build + commit.

Все 5 — **core** коммиты (клапан режет показ, не ветку).

---

## Task 8: `live-5-zoneless` (от core-tip `live-4` = коммит Step 6 Task 7)

**Files:** Modify `app.html` (снять виджеты), `app.config.ts` (убрать провайдер), `angular.json` (убрать polyfill), `users/users.ts`+`.html` (setTimeout-мутация, signal); Modify `package.json` (bonus).

- [ ] **Step 1: ветка от core-tip live-4**
```bash
git checkout live-4-manual -b live-5-zoneless   # live-4 весь core, tip годится
```

- [ ] **Step 2: prep — снять виджеты** убрать `<app-fps-counter/>` и `<app-ticker/>` из `app.html` (файлы остаются; в zoneless NgZone — noop, замерли бы). commit `prep: снять fps/ticker со сцены`.

- [ ] **Step 3: core 1 — удалить провайдер И polyfill (симметрия!)**
  - `app.config.ts`: убрать `provideZoneChangeDetection()` → `providers: []`.
  - `angular.json`: убрать `"zone.js"` из `polyfills`.
  - ⚠️ иначе NG0908. build + commit `feat: zoneless — убрать провайдер и polyfill (симметрия)`.

- [ ] **Step 4: core 2 — «Мутация в setTimeout»** кнопка в `UsersComponent` оборачивает готовую мутацию в `setTimeout(() => this.user.name = …, 0)` → UI молчит, логов нет. build + commit.

- [ ] **Step 5: core 3 — signal + set из setTimeout** signal-поле + `set()` из того же `setTimeout` → точечное обновление (набирается заново, бонусы не наследуются). build + commit.

- [ ] **Step 6: `[bonus]` pnpm remove zone.js**
```bash
source /usr/local/share/nvm/nvm.sh && nvm use default && pnpm remove zone.js && pnpm build
git add -A
git commit -m "[bonus] pnpm remove zone.js — бандл/Network без zone.js

Claude-Session: https://claude.ai/code/session_01FVupRDZQ2fLGYdYW9vBHEc"
```

⚠️ После правок `angular.json` в реальном показе нужен рестарт dev-сервера (в build не важно).

---

## Task 9: Финальная verification

- [ ] **Step 1: build на каждой ветке**
```bash
source /usr/local/share/nvm/nvm.sh && nvm use default
for b in main live-1-default live-2-onpush live-3-ngzone live-4-manual live-5-zoneless; do
  git checkout "$b" && pnpm build || echo "FAIL: $b"
done
git checkout main
```
Expected: зелёная сборка на всех шести.

- [ ] **Step 2: проверка дельт**
```bash
git log --oneline --graph --all
git diff main..live-2-onpush -- src/   # только шаги runbook LIVE 2
```
Expected: в дельтах только соответствующие шаги; `[bonus]` только в хвостах веток (`git log <branch> --oneline`).

- [ ] **Step 3:** вернуться на `main`, финальный `git status` чистый.

---

## Self-Review

- **Spec coverage:** заготовка `main` (T1–2), zone-режим (T1), README (T3), 5 веток с дельтами (T4–8), код-ориентиры слайдов встроены в шаги (user.ts=слайд21, runOutsideAngular=слайд31, detach=слайд36, tick=слайд38), verification (T9). ✔
- **Placeholder scan:** конкретные значения кроме `5e7` (осознанный «подобрать под машину» из брифа) и деталей fps/ticker/zone-контекста, где форма задана слайдами и родительский код показан. ✔
- **Type consistency:** `User {id,name}`, `input.required<User>()`, `renderCount(): string` — единообразно во всех задачах. ✔
- **Правило деривации:** T4/T5 от `main`; T6 от `live-2~1`; T7 от `live-3~1`; T8 от tip `live-4`. Проверки HEAD встроены. ✔
