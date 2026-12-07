const theoryRows = document.getElementById('theoryRows');
const theoryStatus = document.getElementById('theoryStatus');
const refreshInterval = 5 * 60 * 1000;

function makeRow(theory) {
  const row = document.createElement('tr');
  const cells = [
    [theory.name, 'left'],
    [theory.foundation, 'center'],
    [theory.question, 'right'],
  ];

  for (const [text, alignment] of cells) {
    const cell = document.createElement('td');
    cell.className = 'matrix__cell matrix__cell--' + alignment;
    cell.textContent = text;
    row.append(cell);
  }
  return row;
}

async function loadTheories() {
  try {
    const response = await fetch('http://127.0.0.1:8000/theories', {
      cache: 'no-store',
    });
    if (!response.ok) {
      throw new Error('Ошибка HTTP ' + response.status);
    }

    const { data } = await response.json();
    const rows = data.map(makeRow);
    theoryRows.replaceChildren(...rows);
    theoryStatus.textContent = 'Таблица загружена.';
    theoryStatus.classList.remove('matrix-status--error');
  } catch {
    theoryStatus.textContent = 'Не удалось загрузить таблицу. Проверьте, запущен ли сервер.';
    theoryStatus.classList.add('matrix-status--error');
  } finally {
    window.setTimeout(loadTheories, refreshInterval);
  }
}

loadTheories();
