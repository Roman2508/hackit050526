/**
 * compare.js — сторінка порівняння двох фільмів
 * Залежності: db.js, storage.js
 *
 * Логіка:
 *  1. Заповнити обидва <select> фільмами з FILMS
 *  2. Слухати зміни у селектах
 *  3. Коли вибрано обидва — знайти фільми і побудувати таблицю
 */

// ── Стрічка тегів ─────────────────────────────────────────
function buildTape() {
  const track = document.getElementById("tape-track");
  if (!track) return;
  const tags = ["ПОРІВНЯННЯ", "VS", "DRAMA", "SCI-FI", "CRIME", "EPIC", "ПОРІВНЯННЯ", "VS", "DRAMA", "SCI-FI", "CRIME", "EPIC"];
  track.innerHTML = tags.map(t => `<span>★ ${t}</span>`).join("");
}

// ── Заповнити обидва селекти ──────────────────────────────
function buildSelects() {
  const selectA = document.getElementById("select-a");
  const selectB = document.getElementById("select-b");

  const options = FILMS.map(f =>
    `<option value="${f.id}">${f.title} (${f.year})</option>`
  ).join("");

  // Додаємо опції в обидва селекти
  selectA.innerHTML += options;
  selectB.innerHTML += options;

  // Слухачі — при будь-якій зміні перебудовуємо порівняння
  selectA.addEventListener("change", updateComparison);
  selectB.addEventListener("change", updateComparison);
}

// ── Головна функція — викликається при зміні будь-якого селекта
function updateComparison() {
  const idA = document.getElementById("select-a").value;
  const idB = document.getElementById("select-b").value;

  const hint  = document.getElementById("compare-hint");
  const posters = document.getElementById("compare-posters");
  const tableWrap = document.getElementById("compare-table-wrap");

  // Якщо не вибрано обидва — показуємо підказку
  if (!idA || !idB) {
    hint.hidden = false;
    posters.hidden = true;
    tableWrap.hidden = true;
    return;
  }

  // Знаходимо фільми в базі
  const filmA = FILMS.find(f => f.id === idA);
  const filmB = FILMS.find(f => f.id === idB);

  hint.hidden = true;
  renderPosters(filmA, filmB);
  renderTable(filmA, filmB);
}

// ── Постери двох фільмів ──────────────────────────────────
function renderPosters(filmA, filmB) {
  const wrap = document.getElementById("compare-posters");

  document.getElementById("poster-a").innerHTML = `
    <img src="${filmA.poster}" alt="${filmA.title}" />
    <p class="compare-poster-title">${filmA.title}</p>
  `;
  document.getElementById("poster-b").innerHTML = `
    <img src="${filmB.poster}" alt="${filmB.title}" />
    <p class="compare-poster-title">${filmB.title}</p>
  `;

  wrap.hidden = false;
}

// ── Таблиця порівняння ────────────────────────────────────
function renderTable(filmA, filmB) {
  const table = document.getElementById("compare-table");
  const wrap  = document.getElementById("compare-table-wrap");

  // Беремо всі ключі з info (вони однакові для всіх фільмів)
  const keys = Object.keys(filmA.info);

  // Рядок заголовка
  const headerRow = `
    <thead>
      <tr>
        <th class="compare-th compare-th--label">Параметр</th>
        <th class="compare-th compare-th--a">${filmA.title}</th>
        <th class="compare-th compare-th--b">${filmB.title}</th>
      </tr>
    </thead>
  `;

  // Рядки даних — для кожного ключа з info
  const bodyRows = keys.map(key => {
    const valA = filmA.info[key];
    const valB = filmB.info[key];

    // Підсвічуємо якщо значення однакові
    const same = valA === valB;

    return `
      <tr class="compare-row ${same ? "compare-row--same" : ""}">
        <td class="compare-td compare-td--label">${key}</td>
        <td class="compare-td compare-td--a ${highlightClass(key, valA, valB, "a")}">${valA}</td>
        <td class="compare-td compare-td--b ${highlightClass(key, valA, valB, "b")}">${valB}</td>
      </tr>
    `;
  }).join("");

  // Додатковий рядок — оцінка користувача
  const ratingA = getRating(filmA.id);
  const ratingB = getRating(filmB.id);
  const ratingRow = `
    <tr class="compare-row compare-row--user">
      <td class="compare-td compare-td--label">Ваша оцінка</td>
      <td class="compare-td compare-td--a ${ratingA > ratingB ? "compare-td--winner" : ""}">
        ${ratingA > 0 ? "★".repeat(ratingA) + "☆".repeat(5 - ratingA) : "—"}
      </td>
      <td class="compare-td compare-td--b ${ratingB > ratingA ? "compare-td--winner" : ""}">
        ${ratingB > 0 ? "★".repeat(ratingB) + "☆".repeat(5 - ratingB) : "—"}
      </td>
    </tr>
  `;

  // Рядок watchlist
  const wlA = isInWatchlist(filmA.id);
  const wlB = isInWatchlist(filmB.id);
  const watchlistRow = `
    <tr class="compare-row">
      <td class="compare-td compare-td--label">У списку перегляду</td>
      <td class="compare-td compare-td--a">${wlA ? "🔖 Так" : "—"}</td>
      <td class="compare-td compare-td--b">${wlB ? "🔖 Так" : "—"}</td>
    </tr>
  `;

  table.innerHTML = headerRow + `<tbody>${bodyRows}${ratingRow}${watchlistRow}</tbody>`;
  wrap.hidden = false;
}

// ── Визначає клас-переможець для числових полів ───────────
// Порівнює числові значення і підсвічує більше
function highlightClass(key, valA, valB, side) {
  // Поля де більше = краще
  const higherBetter = ["Рейтинг IMDb", "Касові збори", "Бюджет", "Тривалість"];
  if (!higherBetter.includes(key)) return "";

  // Витягуємо числа з рядків: "$836 млн" → 836, "8.8 / 10" → 8.8
  const numA = parseFloat(valA.replace(/[^0-9.]/g, ""));
  const numB = parseFloat(valB.replace(/[^0-9.]/g, ""));

  if (isNaN(numA) || isNaN(numB) || numA === numB) return "";

  if (side === "a") return numA > numB ? "compare-td--winner" : "compare-td--loser";
  if (side === "b") return numB > numA ? "compare-td--winner" : "compare-td--loser";
  return "";
}

// ── Точка входу ───────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  buildTape();
  buildSelects();
});
