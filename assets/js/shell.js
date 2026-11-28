const pages = {
  home: 'index.js',
  books: 'books.js',
  authors: 'authors.js',
  countries: 'countries.js',
  upload: 'upload.js',
};

function loadStyle(href) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

function rootPrefix() {
  return location.pathname.replace(/\\/g, '/').includes('/pages/') ? '../' : '';
}

function renderNav(email) {
  const root = rootPrefix();
  const userInfo = email ? `<span class="user-email">${email}</span>` : '';
  document.body.insertAdjacentHTML('afterbegin', `
    <nav>
      <div class="nav-links">
        <a href="${root}index.html">Home</a>
        <a href="${root}pages/books.html">Books</a>
        <a href="${root}pages/authors.html">Authors</a>
        <a href="${root}pages/countries.html">Countries</a>
        <a href="${root}pages/upload.html">Upload Data</a>
      </div>
      <div class="nav-right">
        ${userInfo}
        <button id="logout-btn" class="btn btn-outline-secondary btn-sm">Logout</button>
      </div>
    </nav>
  `);
}

function runReadyListenersImmediately() {
  const addEventListener = document.addEventListener.bind(document);
  document.addEventListener = (type, listener, options) => {
    if (type === 'DOMContentLoaded' && document.readyState !== 'loading') {
      listener(new Event('DOMContentLoaded'));
      return;
    }
    return addEventListener(type, listener, options);
  };
}

async function start() {
  const page = document.body.dataset.page;
  const pageFile = pages[page];
  if (!pageFile) throw new Error(`Unknown page "${page}"`);

  const asset = (path) => new URL(path, import.meta.url).href;
  loadStyle('https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css');
  loadStyle('https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/css/select2.min.css');
  loadStyle(asset('../css/style.css'));

  const icon = document.createElement('link');
  icon.rel = 'icon';
  icon.type = 'image/png';
  icon.href = asset('../images/favicon.png');
  document.head.appendChild(icon);

  await loadScript('https://cdn.jsdelivr.net/npm/jquery@3.6.0/dist/jquery.min.js');
  await loadScript('https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/js/select2.min.js');
  await loadScript('https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js');
  if (page === 'upload') {
    await loadScript('https://cdn.jsdelivr.net/npm/papaparse@5.4.1/papaparse.min.js');
  }
  await loadScript('https://unpkg.com/@supabase/supabase-js@2/dist/umd/supabase.js');
  await loadScript(asset('./auth.js'));
  await loadScript(asset('./utils.js'));

  try {
    await window.requireAuth();
  } catch (error) {
    if (error?.message !== 'Not authenticated') console.error(error);
    return;
  }

  const { data: { session } } = await window.db.auth.getSession();
  renderNav(session?.user?.email || '');
  window.setupLogoutButton();

  runReadyListenersImmediately();
  await loadScript(asset(`./${pageFile}`));
}

start();
