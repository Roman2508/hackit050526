function getFilmIdFromURL() {
  const params = new URLSearchParams(window.location.search)
  return params.get("id")
}

function findFilm(id) {
  return FILMS.find((f) => f.id === id) || null
}

function renderHeader(film) {
  document.title = `${film.title} - Кінотека`
  const inner = document.querySelector(".header-inner")
  if (!inner) return

  inner.innerHTML = `
    <a href="index.html" class="header-label" style="text-decoration: none"> &larr; Повернутись на головну </a>
    <span class="header-label">${film.genre} / ${film.year}</span>
    <h1>${film.title}</h1>
    <span class="header-sub">Реж. ${film.director}</span>
  `
}

const id = getFilmIdFromURL()
if (id) {
  const film = findFilm(id)

  renderHeader(film)
}
