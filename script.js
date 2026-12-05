document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const themeToggle = document.getElementById('themeToggle');
  const searchInput = document.getElementById('searchInput');
  const searchButton = document.getElementById('searchButton');
  const categoryButtons = [...document.querySelectorAll('.category-btn')];
  const toolCards = [...document.querySelectorAll('.tool-card')];
  const noResults = document.getElementById('noResults');

  // Tema tercihini koru; ilk ziyarette sistem tercihini kullan.
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('theme') || localStorage.getItem('pc-theme'); } catch (error) { /* storage may be disabled */ }
  const systemPrefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const applyTheme = (dark) => {
    body.classList.toggle('dark', dark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    if (themeToggle) {
      themeToggle.innerHTML = `<svg class="theme-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path class="icon-moon" d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.6 8.6 0 1 0 20.2 15.1Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><g class="icon-sun" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></g></svg>`;
      themeToggle.setAttribute('aria-pressed', String(dark));
      themeToggle.setAttribute('aria-label', dark ? 'Açık temaya geç' : 'Koyu temaya geç');
    }
  };
  applyTheme(savedTheme ? savedTheme === 'dark' : Boolean(systemPrefersDark));

  themeToggle?.addEventListener('click', () => {
    const dark = !body.classList.contains('dark');
    applyTheme(dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); localStorage.setItem('pc-theme', dark ? 'dark' : 'light'); } catch (error) { /* theme still works for this page */ }
  });

  let activeCategory = 'all';
  const normalize = (value) => value
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  const filterTools = () => {
    const query = normalize(searchInput?.value || '');
    let visibleCount = 0;

    toolCards.forEach((card) => {
      const category = card.dataset.category || '';
      const title = card.querySelector('h3')?.textContent || '';
      const description = card.querySelector('p')?.textContent || '';
      const keywords = card.dataset.name || '';
      const searchable = normalize([title, description, keywords].join(' '));
      const matchesCategory = activeCategory === 'all' || category === activeCategory;
      const matchesQuery = !query || searchable.includes(query);
      const visible = matchesCategory && matchesQuery;

      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (noResults) noResults.hidden = visibleCount !== 0;
  };

  categoryButtons.forEach((button) => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category || 'all';
      categoryButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle('active', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      filterTools();
    });
  });

  searchInput?.addEventListener('input', filterTools);
  searchButton?.addEventListener('click', filterTools);
  searchInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      filterTools();
      document.getElementById('araclar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (event.key === 'Escape') {
      searchInput.value = '';
      filterTools();
    }
  });

  // Kategori ve arama filtreleri birlikte çalışır.
  filterTools();
});
