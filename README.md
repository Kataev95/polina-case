# Дело №17-П — шаблон HTML-квеста

Это статический сайт-квест без бота и без сервера. Его можно залить на GitHub Pages, Netlify, Vercel или любой обычный хостинг.

## Что уже внутри

- `index.html` — обложка дела.
- `scene.html` — место преступления с кликабельными уликами.
- `evidence.html` — список найденных улик.
- `cctv.html` — раздел камер наблюдения.
- `phone.html` — телефон Полины с кодом `2312`.
- `suspects.html` — карточки подозреваемых.
- `finale.html` — финальный выбор виновного.
- `css/style.css` — общий стиль.
- `js/game.js` — логика игры, улики, переписки и финал.
- `images/` — изображения, которые можно заменить своими.
- `video/` — папка для MP4-файлов камер.

## Что заменить на свои файлы

### Обложка и основные изображения

Замени файлы в папке `images` на свои, сохранив имена:

```text
images/cover.png
images/polina_silhouette.png
images/crime_scene.png
```

### Улики

Файлы улик лежат здесь:

```text
images/clues/phone.png
images/clues/note.png
images/clues/ring.png
images/clues/footprint.png
images/clues/receipt.png
images/clues/sd_card.png
images/clues/bracelet.png
images/clues/timeline.png
```

Если хочешь поменять названия файлов, измени пути в `js/game.js` в объекте `CLUES`.

### Подозреваемые

Файлы карточек лежат здесь:

```text
images/suspects/artem.png
images/suspects/lera.png
images/suspects/max.png
images/suspects/danil.png
images/suspects/sever.png
```

### Видео

Положи MP4-файлы сюда:

```text
video/camera_01.mp4
video/camera_02.mp4
video/camera_03.mp4
video/camera_04.mp4
```

Если видео называются иначе, измени `src` в `cctv.html`.

## Как запустить локально

Самый простой способ — открыть `index.html` двойным кликом.

Но лучше запустить локальный сервер. В папке проекта открой терминал и напиши:

```bash
python -m http.server 8000
```

Потом открой в браузере:

```text
http://localhost:8000
```

## Как залить на GitHub Pages

1. Зарегистрируйся или войди на GitHub.
2. Создай новый репозиторий, например `polina-case`.
3. Загрузи все файлы из этой папки в репозиторий.
4. Открой `Settings` → `Pages`.
5. В разделе `Build and deployment` выбери:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
6. Нажми `Save`.
7. Через 1–3 минуты сайт будет доступен по ссылке вида:

```text
https://USERNAME.github.io/polina-case/
```

## Важное ограничение

Прогресс хранится в браузере игрока через `localStorage`. Это значит:

- у каждого игрока свой прогресс;
- после очистки браузера прогресс пропадёт;
- это не общий серверный прогресс чата.

Для квеста без бота это нормальный первый вариант.

## Как менять текст переписок

Открой файл:

```text
js/game.js
```

Найди объект `CHATS`. Там находятся все сообщения.

Пример:

```js
lera: {
  title: 'Лера ↔ Полина',
  messages: [
    ['20:03', 'Лера', 'Ты точно хочешь туда идти?'],
    ['20:04', 'Полина', 'Да. Уже поздно отступать.']
  ]
}
```

## Как менять правильный финал

Открой `js/game.js` и найди функцию:

```js
checkFinalAnswer(answer)
```

Сейчас правильный ответ:

```js
answer === 'max'
```

Можно заменить на другого подозреваемого.

## Как менять точки на месте преступления

Открой `scene.html`. Там есть кнопки:

```html
<button class="hotspot" style="left: 25%; top: 77%;" onclick="openClue('phone')"></button>
```

Параметры `left` и `top` отвечают за положение точки на картинке.

