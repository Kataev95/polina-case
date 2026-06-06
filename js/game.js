/* =========================================================
   ДЕЛО №17-П. Основная логика игры
   Здесь хранятся улики, переписки, прогресс и финальная проверка.
   Всё работает без сервера и без Telegram-бота.
   Прогресс хранится в localStorage браузера игрока.
   ========================================================= */

const CLUES = {
  phone: {
    title: 'Разбитый телефон',
    image: 'images/clues/phone.png',
    text: 'Экран разбит. Последняя активность устройства: 23:56. Часть переписок удалена вручную.',
    hint: 'Эта улика открывает раздел «Телефон Полины».'
  },
  note: {
    title: 'Записка «Чёрный вход»',
    image: 'images/clues/note.png',
    text: 'На мокрой бумаге написано: «Чёрный вход. 23:12». Именно этот код пригодится для разблокировки телефона.',
    hint: 'Код доступа: 2312.'
  },
  ring: {
    title: 'Кольцо',
    image: 'images/clues/ring.png',
    text: 'Обычное серебристое кольцо. Оно найдено рядом с основным следом обуви. Принадлежность не установлена.',
    hint: 'Может быть личной вещью или ложным следом.'
  },
  footprint: {
    title: 'След обуви',
    image: 'images/clues/footprint.png',
    text: 'След на мокром асфальте. Размер и рисунок подошвы не совпадают с очевидной версией против Артёма.',
    hint: 'Сравни с карточками подозреваемых.'
  },
  receipt: {
    title: 'Чек кафе «Север»',
    image: 'images/clues/receipt.png',
    text: 'Чек подтверждает, что Полина была у кафе около 21:47. Это важно для проверки алиби.',
    hint: 'Проверь Леру и Артёма.'
  },
  sd: {
    title: 'SD-карта с камер',
    image: 'images/clues/sd_card.png',
    text: 'Карта памяти с записями камер. Один из файлов повреждён, но фрагменты можно открыть в разделе камер.',
    hint: 'После этой улики внимательно смотри «Чёрный вход».'
  },
  bracelet: {
    title: 'Разорванная цепочка',
    image: 'images/clues/bracelet.png',
    text: 'Фрагмент цепочки найден рядом с местом конфликта. Неясно, потеряли её случайно или во время борьбы.',
    hint: 'Не делай вывод только по одной вещи.'
  },
  timeline: {
    title: 'Лист с таймлайном',
    image: 'images/clues/timeline.png',
    text: 'На листе записаны ключевые точки: «Север», «подъезд», «сигнал», «тень». Это маршрут реконструкции.',
    hint: 'Собери последовательность перед финалом.'
  }
};

const CHATS = {
  lera: {
    title: 'Лера ↔ Полина',
    messages: [
      ['20:03', 'Лера', 'Ты точно хочешь туда идти?'],
      ['20:04', 'Полина', 'Да. Уже поздно отступать.'],
      ['20:04', 'Лера', 'Полин, ты понимаешь, что если это правда, то он не просто удалял сообщения?'],
      ['20:05', 'Полина', 'Понимаю.'],
      ['20:06', 'Полина', 'Потому что если пойду не одна, он не появится.'],
      ['20:08', 'Полина', 'После кафе. Если через час не отвечу — открой архив.'],
      ['20:12', 'Полина', 'Я уже устала молчать.']
    ]
  },
  artem: {
    title: 'Артём ↔ Полина',
    messages: [
      ['22:41', 'Артём', 'Ты опять с ними сидела?'],
      ['22:42', 'Полина', 'Не начинай.'],
      ['22:45', 'Артём', 'Там есть человек, который тебя использует.'],
      ['22:47', 'Полина', 'Ты про кого?'],
      ['22:51', 'Артём', 'У меня нет доступа к архиву.'],
      ['22:52', 'Полина', 'Зато у Макса есть.'],
      ['22:53', 'Артём', 'Вот именно.']
    ]
  },
  max: {
    title: 'Макс ↔ Полина',
    messages: [
      ['18:26', 'Полина', 'Зачем ты удалил вчерашнюю ветку?'],
      ['18:27', 'Макс', 'Какую ветку?'],
      ['18:29', 'Полина', 'Там были не оскорбления. Там были даты.'],
      ['18:32', 'Полина', 'Нет. Я просто сохранила копии.'],
      ['18:36', 'Макс', 'Лучше не трогай это.'],
      ['18:40', 'Макс', 'Не в чате.'],
      ['18:41', 'Макс', 'После кафе. Чёрный вход.']
    ]
  },
  sever: {
    title: 'Север ↔ Полина',
    messages: [
      ['00:14', 'Север', 'Ты не должна была сохранять это.'],
      ['00:15', 'Полина', 'Кто ты?'],
      ['00:18', 'Север', 'Удали архив.'],
      ['00:18', 'Полина', 'Нет.'],
      ['00:19', 'Север', 'Тогда тебе придётся объяснять, почему ты сама оказалась виновата.'],
      ['00:22', 'Полина', 'Я покажу это Максу.'],
      ['00:23', 'Север', 'Он уже видел.']
    ]
  },
  group: {
    title: 'Общий чат',
    messages: [
      ['23:31', 'Полина', 'Вы правда думаете, что удалённые сообщения исчезают навсегда?'],
      ['23:32', 'Макс', 'Полина, не начинай.'],
      ['23:33', 'Полина', 'Спросите у того, кто вчера чистил архив.'],
      ['23:35', 'Макс', 'Удали это.'],
      ['23:36', 'Система', 'Сообщение удалено.'],
      ['23:37', 'Система', 'Сообщение удалено.'],
      ['23:39', 'Макс', 'Я. Потому что вы опять устраиваете цирк.'],
      ['23:40', 'Полина', 'Если я пропаду, не верьте тому, кто первым начнёт искать.']
    ]
  },
  final: {
    title: 'Восстановленный фрагмент',
    messages: [
      ['23:48', 'Полина', 'Я пришла.'],
      ['23:48', 'Макс', 'Вижу.'],
      ['23:49', 'Полина', 'Ты где?'],
      ['23:49', 'Макс', 'За дверью.'],
      ['23:50', 'Полина', 'Почему свет выключен?'],
      ['23:50', 'Макс', 'Чтобы нас не видели.'],
      ['23:52', 'Полина', 'Если ты тронешь архив, он уйдёт Лере.'],
      ['23:52', 'Макс', 'Ты не успела настроить отправку.'],
      ['23:53', 'Полина', 'Проверь.']
    ]
  }
};

// Сохраняет найденную улику.
function markClueFound(id) {
  const found = new Set(JSON.parse(localStorage.getItem('polina_found_clues') || '[]'));
  found.add(id);
  localStorage.setItem('polina_found_clues', JSON.stringify([...found]));
}

// Возвращает список найденных улик.
function getFoundClues() {
  return JSON.parse(localStorage.getItem('polina_found_clues') || '[]');
}

// Открывает модальное окно с уликой.
function openClue(id) {
  const clue = CLUES[id];
  if (!clue) return;

  markClueFound(id);

  const modal = document.getElementById('clueModal');
  const title = document.getElementById('clueTitle');
  const text = document.getElementById('clueText');
  const hint = document.getElementById('clueHint');
  const image = document.getElementById('clueImage');

  if (title) title.textContent = clue.title;
  if (text) text.textContent = clue.text;
  if (hint) hint.textContent = clue.hint;
  if (image) image.src = clue.image;

  modal?.classList.add('active');
}

// Закрывает модальное окно с уликой.
function closeClue() {
  document.getElementById('clueModal')?.classList.remove('active');
}

// Рисует список найденных улик на странице evidence.html.
function renderEvidence() {
  const container = document.getElementById('evidenceGrid');
  if (!container) return;

  const found = getFoundClues();
  container.innerHTML = '';

  if (found.length === 0) {
    container.innerHTML = '<div class="panel"><h3>Улики пока не найдены</h3><p>Вернись на место преступления и нажимай на отмеченные зоны.</p></div>';
    return;
  }

  found.forEach(id => {
    const clue = CLUES[id];
    if (!clue) return;
    const card = document.createElement('article');
    card.className = 'asset-card';
    card.innerHTML = `
      <img src="${clue.image}" alt="${clue.title}">
      <div class="asset-card-body">
        <h3>${clue.title}</h3>
        <p>${clue.text}</p>
      </div>
    `;
    container.appendChild(card);
  });
}

// Разблокирует телефон кодом из записки.
function unlockPhone() {
  const input = document.getElementById('phoneCode');
  const notice = document.getElementById('phoneNotice');
  const lock = document.getElementById('phoneLock');
  const content = document.getElementById('phoneContent');

  if (!input || !notice || !lock || !content) return;

  if (input.value.trim() === '2312') {
    localStorage.setItem('polina_phone_unlocked', 'true');
    lock.classList.add('hidden');
    content.classList.remove('hidden');
    notice.textContent = 'Телефон разблокирован.';
    notice.className = 'notice good';
    renderChat('lera');
  } else {
    notice.textContent = 'Код неверный. Подсказка есть на месте преступления.';
    notice.className = 'notice bad';
  }
}

// Проверяет, был ли телефон уже открыт раньше.
function initPhone() {
  const lock = document.getElementById('phoneLock');
  const content = document.getElementById('phoneContent');
  if (!lock || !content) return;

  if (localStorage.getItem('polina_phone_unlocked') === 'true') {
    lock.classList.add('hidden');
    content.classList.remove('hidden');
    renderChat('lera');
  }
}

// Показывает выбранную переписку.
function renderChat(chatId) {
  const chat = CHATS[chatId];
  const box = document.getElementById('messages');
  const title = document.getElementById('chatTitle');
  if (!chat || !box || !title) return;

  title.textContent = chat.title;
  box.innerHTML = '';

  document.querySelectorAll('.chat-tabs button').forEach(button => {
    button.classList.toggle('active', button.dataset.chat === chatId);
  });

  chat.messages.forEach(([time, from, text]) => {
    const div = document.createElement('div');
    div.className = 'message' + (from === 'Полина' ? ' self' : '');
    div.innerHTML = `<small>${time} — ${from}</small>${text}`;
    box.appendChild(div);
  });
}

// Отмечает, что игрок посмотрел камеру.
function markCameraWatched(id) {
  localStorage.setItem(`polina_camera_${id}`, 'watched');
  const notice = document.getElementById(`cameraNotice${id}`);
  if (notice) {
    notice.textContent = 'Фрагмент отмечен как просмотренный.';
    notice.className = 'notice good';
  }
}

// Проверяет финальную версию.
function checkFinalAnswer(answer) {
  const result = document.getElementById('finalResult');
  if (!result) return;

  if (answer === 'max') {
    result.innerHTML = `
      <div class="panel">
        <h2 class="good">Версия подтверждена</h2>
        <p>Макс контролировал архив, удалял сообщения и назначил встречу у чёрного входа. Он ошибся в одном: камера всё-таки записывала.</p>
        <p>Полина успела оставить страховку через Леру. Дело закрыто не полностью, но главная версия собрана правильно.</p>
      </div>
    `;
    localStorage.setItem('polina_final_solved', 'true');
  } else {
    result.innerHTML = `
      <div class="panel">
        <h2 class="bad">Версия не сходится</h2>
        <p>Этот подозреваемый выглядит правдоподобно, но версия противоречит архиву чата, записке и камере у чёрного входа.</p>
      </div>
    `;
  }
}

// Полный сброс прогресса. Удобно для тестов.
function resetProgress() {
  localStorage.removeItem('polina_found_clues');
  localStorage.removeItem('polina_phone_unlocked');
  localStorage.removeItem('polina_final_solved');
  ['1', '2', '3', '4'].forEach(id => localStorage.removeItem(`polina_camera_${id}`));
  location.reload();
}

window.addEventListener('DOMContentLoaded', () => {
  renderEvidence();
  initPhone();
});
