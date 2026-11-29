'use strict';

const root = document.documentElement;
const colorButton = document.querySelector('#color-toggle');

function updateColorButton() {
  const light = root.dataset.color === 'light';
  colorButton.setAttribute('aria-label', light ? '切换到深色模式' : '切换到浅色模式');
  document.querySelector('meta[name="theme-color"]').content = light ? '#fff8fa' : '#231d29';
}

updateColorButton();
colorButton.addEventListener('click', () => {
  root.dataset.color = root.dataset.color === 'light' ? 'dark' : 'light';
  updateColorButton();
  try {
    localStorage.setItem('yubo-color', root.dataset.color);
  } catch {
    // The current page can still change colors when storage is unavailable.
  }
});

const searchButton = document.querySelector('#search-toggle');
const searchDialog = document.querySelector('#site-search');
const searchInput = document.querySelector('#search-query');
const searchStatus = document.querySelector('#search-status');
const searchResults = document.querySelector('#search-results');
let indexRequest;
let searchRun = 0;

function loadSearchIndex() {
  if (!indexRequest) {
    indexRequest = fetch(searchDialog.dataset.index)
      .then(response => {
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json();
      })
      .then(entries => entries.map(entry => ({
        ...entry,
        searchable: [entry.title, entry.description, ...entry.categories, ...entry.tags, entry.content]
          .join(' ').toLocaleLowerCase('zh')
      })))
      .catch(error => {
        indexRequest = undefined;
        throw error;
      });
  }
  return indexRequest;
}

function makeResult(entry) {
  const row = document.createElement('li');
  const link = document.createElement('a');
  const title = document.createElement('strong');
  link.href = entry.url;
  title.textContent = entry.title;
  link.append(title);
  if (entry.description) {
    const summary = document.createElement('p');
    summary.textContent = entry.description;
    link.append(summary);
  }
  row.append(link);
  return row;
}

async function renderSearch() {
  const run = ++searchRun;
  const query = searchInput.value.trim().toLocaleLowerCase('zh');
  searchResults.replaceChildren();
  if (!query) {
    searchStatus.textContent = '';
    return;
  }

  searchStatus.textContent = '搜索中…';
  try {
    const index = await loadSearchIndex();
    if (run !== searchRun || !searchDialog.open) return;
    const terms = query.split(/\s+/);
    const matches = index.filter(entry => terms.every(term => entry.searchable.includes(term)));
    searchResults.replaceChildren(...matches.slice(0, 30).map(makeResult));
    searchStatus.textContent = matches.length
      ? `找到 ${matches.length} 篇文章${matches.length > 30 ? '，显示前 30 篇' : ''}`
      : '没有找到相关文章。';
  } catch {
    if (run === searchRun && searchDialog.open) {
      searchStatus.textContent = '暂时无法加载搜索，请重新输入关键词再试。';
    }
  }
}

function openSearch() {
  if (searchDialog.open) return;
  searchDialog.showModal();
  searchInput.focus();
  renderSearch();
}

searchButton.addEventListener('click', openSearch);
searchInput.addEventListener('input', renderSearch);
searchDialog.addEventListener('close', () => searchButton.focus());
searchDialog.addEventListener('click', event => {
  if (event.target !== searchDialog) return;
  const bounds = searchDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) searchDialog.close();
});

document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSearch();
  }
});
