/* Website editor. Builds a form from content.js and publishes the result to GitHub. */
(() => {
  const $ = id => document.getElementById(id);
  const clone = o => JSON.parse(JSON.stringify(o));
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n; };

  let data = clone(window.SITE_CONTENT);
  let base = JSON.stringify(data);   // what is live
  let pending = {};                  // new pictures not yet published: path -> data URL
  let past = [];
  let tab = 'home';
  let dirtyAsk = false;
  const open = new Set();
  const DRAFT = 'ceii-draft:' + location.pathname, AUTH = 'ceii-github:' + location.pathname;

  const TABS = { home: 'Home page', services: 'Services', servicesPage: 'Services list page', about: 'About page', contact: 'Contact', pages: 'Extra pages', menu: 'Menu', site: 'Name and footer', colors: 'Colours' };
  const HINTS = {
    services: 'Each service has its own page. Add, reorder, hide or delete them here.',
    pages: 'Make a new page here, then link to it from the Menu using page.html?p= followed by its web address name.',
    menu: 'Links: index.html, services.html, about.html, contact.html, services.html?s=name for one service, or a full https:// address.',
    contact: 'The enquiry form appears on the Contact page once you add an email address. Everything here is public.',
    colors: 'White text sits on the main, dark and support colours, so keep those three dark. Keep the accent and pale colours light.'
  };
  const LABELS = { fullName: 'Full name', short: 'Short description (on the tile)', intro: 'Introduction', slug: 'Web address name (small letters and hyphens)', status: 'Status label', imageAlt: 'Picture description (for people who cannot see it)', image: 'Picture', button2: 'Second button', link: 'Link', visible: 'Show on the website', numbered: 'Number the list', items: 'List', blocks: 'Page sections', weeks: 'Weeks', facts: 'Key facts', japan: 'Japan–Cambodia partnership', cycle: 'Research to practice', course: 'Featured course', hero: 'Top of the page', notice: 'Notice bar', updates: 'News and events', people: 'People', table: 'Table', main: 'Main colour', dark: 'Dark colour', support: 'Support colour', accent: 'Accent colour', pale: 'Pale colour', color: 'Tile colour', text: 'Text', note: 'Note', journal: 'Journal website', facebook: 'Facebook page address', linkedin: 'LinkedIn page address', comingSoon: 'Text shown while there is no email or phone' };
  const label = k => LABELS[k] || k.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/^./, c => c.toUpperCase());
  const BLOCK = { heading: 'New section', text: '', items: [], numbered: false, table: { columns: [], rows: [] } };
  const NEW = {
    blocks: BLOCK,
    pages: { slug: 'new-page', title: 'New page', intro: '', image: '', imageAlt: '', blocks: [], visible: true },
    services: { slug: 'new-service', name: 'New service', color: 'sky', status: '', short: '', intro: '', image: '', imageAlt: '', blocks: [], note: '', visible: true },
    menu: { label: 'New link', link: '' },
    facts: { label: '', value: '' },
    people: { name: '', role: 'New role', text: '', image: '' },
    'updates.items': { title: 'New item', date: '', text: '', image: '', imageAlt: '', link: '' }
  };
  const ONE = { blocks: 'section', pages: 'page', services: 'service', menu: 'link', facts: 'fact', people: 'person', 'updates.items': 'news item' };

  // --- changes, undo, draft ---
  let typing = null, saveTimer;
  const snapshot = () => JSON.stringify(data);
  function remember(key) { // one undo step per field visit
    if (key && typing === key) return;
    typing = key || null;
    past.push(snapshot()); if (past.length > 80) past.shift();
  }
  function changed() {
    const dirty = snapshot() !== base || Object.keys(pending).length > 0;
    $('state').textContent = dirty ? 'You have unpublished changes' : 'No unpublished changes';
    $('undo').disabled = !past.length;
    preview();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (dirtyAsk) return;
      try { if (dirty) localStorage.setItem(DRAFT, JSON.stringify({ data, pending })); else localStorage.removeItem(DRAFT); }
      catch { $('state').textContent = 'Unpublished changes. Pictures are too large to keep as a draft, so publish before closing.'; }
    }, 400);
    return dirty;
  }
  const act = fn => { remember(); fn(); draw(); changed(); };
  $('undo').onclick = () => { data = JSON.parse(past.pop()); typing = null; draw(); changed(); };
  addEventListener('beforeunload', e => { if (snapshot() !== base || Object.keys(pending).length) e.preventDefault(); });

  // --- preview ---
  const view = $('view');
  const sendPreview = () => view.contentWindow.postMessage({ ceii: data, images: pending }, location.origin === 'null' ? '*' : location.origin);
  let pvTimer; const preview = () => { clearTimeout(pvTimer); pvTimer = setTimeout(sendPreview, 150); };
  addEventListener('message', e => { if (e.source === view.contentWindow && e.data && e.data.ready) sendPreview(); });
  let shown = 'index.html';
  const show = u => { if (u !== shown) { shown = u; view.src = u; } };
  $('phone').onclick = e => e.target.setAttribute('aria-pressed', $('frame').classList.toggle('phone'));

  // --- form ---
  const isTable = v => v && Array.isArray(v.columns) && Array.isArray(v.rows);
  const moveOps = (arr, i, what) => el('div', { className: 'ops' },
    el('button', { className: 'link', type: 'button', textContent: 'Up', ariaLabel: `Move ${what} up`, disabled: i === 0, onclick: () => act(() => arr.splice(i - 1, 0, arr.splice(i, 1)[0])) }),
    el('button', { className: 'link', type: 'button', textContent: 'Down', ariaLabel: `Move ${what} down`, disabled: i === arr.length - 1, onclick: () => act(() => arr.splice(i + 1, 0, arr.splice(i, 1)[0])) }),
    el('button', { className: 'link del', type: 'button', textContent: 'Delete', ariaLabel: `Delete ${what}`, onclick: () => act(() => arr.splice(i, 1)) }));

  function area(obj, k, path, aria) {
    return el('textarea', { rows: 1, value: obj[k] ?? '', ariaLabel: aria, oninput: e => { remember(path); obj[k] = e.target.value; changed(); } });
  }
  function tableEditor(t, path) {
    const head = el('tr', {}, ...t.columns.map((c, i) => el('th', {}, area(t.columns, i, `${path}.c${i}`, `Heading ${i + 1}`), el('button', { className: 'link del', type: 'button', textContent: 'Delete column', onclick: () => act(() => { t.columns.splice(i, 1); t.rows.forEach(r => r.splice(i, 1)); if (!t.columns.length) t.rows.length = 0; }) }))), el('th', { className: 'op' }));
    const rows = t.rows.map((r, ri) => el('tr', {}, ...t.columns.map((c, i) => el('td', {}, area(r, i, `${path}.${ri}.${i}`, `Row ${ri + 1}, ${c}`))), el('td', { className: 'op' }, moveOps(t.rows, ri, `row ${ri + 1}`))));
    return el('div', { className: 'list' }, t.columns.length ? el('div', { className: 'tbl' }, el('table', {}, head, ...rows)) : el('p', { className: 'hint', textContent: 'No table in this section.' }),
      el('div', { className: 'ops' },
        t.columns.length ? el('button', { className: 'link', type: 'button', textContent: 'Add row', onclick: () => act(() => t.rows.push(t.columns.map(() => ''))) }) : null,
        el('button', { className: 'link', type: 'button', textContent: t.columns.length ? 'Add column' : 'Add a table', onclick: () => act(() => { if (t.columns.length) { t.columns.push('New column'); t.rows.forEach(r => r.push('')); } else { t.columns.push('Item', 'Details'); t.rows.push(['', '']); } }) })));
  }
  function picker(obj, path) {
    const cur = obj.image;
    const file = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/svg+xml', id: path, onchange: async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const [name, url] = await readPicture(f);
        act(() => { pending[name] = url; obj.image = name; });
      } catch { say('That picture could not be read. Try a JPG or PNG file.'); }
    } });
    return el('div', { className: 'field pic' }, el('label', { htmlFor: path, textContent: label('image') }), cur ? el('img', { src: pending[cur] || cur, alt: 'Current picture' }) : null, file,
      cur ? el('button', { className: 'link del', type: 'button', textContent: 'Remove picture', style: 'justify-self:start', onclick: () => act(() => { obj.image = ''; }) }) : null);
  }
  async function readPicture(f) {
    const stem = (f.name.replace(/\.[^.]+$/, '').normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'picture') + '-' + Date.now().toString(36);
    if (f.type === 'image/svg+xml') return [`images/${stem}.svg`, await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); })];
    const bmp = await createImageBitmap(f), k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const c = el('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const png = f.type === 'image/png';
    return [`images/${stem}.${png ? 'png' : 'jpg'}`, c.toDataURL(png ? 'image/png' : 'image/jpeg', .85)];
  }
  function field(obj, k, path) {
    const v = obj[k], id = path;
    if (k === 'image') return picker(obj, path);
    if (typeof v === 'boolean') return el('label', { className: 'check', htmlFor: id }, el('input', { type: 'checkbox', id, checked: v, onchange: e => { remember(); obj[k] = e.target.checked; changed(); } }), label(k));
    if (k === 'color') return el('label', { className: 'field', htmlFor: id }, label(k), el('select', { id, onchange: e => { remember(); obj[k] = e.target.value; changed(); } }, ...[['red', 'Main'], ['indigo', 'Support'], ['yellow', 'Accent'], ['sky', 'Pale'], ['deep', 'Dark']].map(([x, n]) => el('option', { value: x, textContent: n, selected: x === v }))));
    if (typeof v === 'string') {
      const set = e => { remember(path); obj[k] = k === 'slug' ? e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') : e.target.value; changed(); };
      if (path.startsWith('colors.')) return el('label', { className: 'field', htmlFor: id }, label(k), el('input', { type: 'color', id, value: v, oninput: set }));
      const short = ['slug', 'link', 'email', 'phone', 'facebook', 'linkedin', 'journal', 'date', 'status', 'name', 'label', 'value'].includes(k);
      const inp = short ? el('input', { type: k === 'email' ? 'email' : 'text', id, value: v, oninput: set }) : el('textarea', { rows: 1, id, value: v, oninput: set });
      return el('label', { className: 'field', htmlFor: id }, label(k), inp);
    }
    if (Array.isArray(v)) return group(label(k), list(v, k, path));
    if (isTable(v)) return group(label(k), tableEditor(v, path));
    return group(label(k), ...fields(v, path));
  }
  const group = (name, ...kids) => el('fieldset', {}, el('legend', { textContent: name }), ...kids);
  function fields(obj, path) {
    const out = Object.keys(obj).filter(k => !(isTable(obj) && (k === 'columns' || k === 'rows'))).map(k => field(obj, k, `${path}.${k}`));
    if (isTable(obj)) out.push(group('Table', tableEditor(obj, path + '.table')));
    return out;
  }
  function list(arr, key, path) {
    const kind = path.endsWith('updates.items') ? 'updates.items' : key;
    const tpl = NEW[kind];
    if (!tpl) return el('div', { className: 'list' }, ...arr.map((v, i) => el('div', { className: 'row' }, area(arr, i, `${path}.${i}`, `${label(key)} ${i + 1}`), moveOps(arr, i, `line ${i + 1}`))),
      el('button', { className: 'link', type: 'button', style: 'justify-self:start', textContent: 'Add line', onclick: () => act(() => arr.push('')) }));
    return el('div', { className: 'list' }, ...arr.map((o, i) => {
      const id = `${path}.${i}`, name = o.heading || o.title || o.name || o.label || o.role || `Item ${i + 1}`;
      const d = el('details', { className: 'item', open: open.has(o) }, el('summary', { textContent: name + (o.visible === false ? ' (hidden)' : '') }),
        el('div', { className: 'in' }, ...fields(o, id), el('div', { className: 'ops' }, ...moveOps(arr, i, name).childNodes, el('button', { className: 'link', type: 'button', textContent: 'Duplicate', onclick: () => act(() => { const c = clone(o); if (c.slug) c.slug += '-copy'; arr.splice(i + 1, 0, c); }) }))));
      d.ontoggle = () => { d.open ? open.add(o) : open.delete(o); if (d.open && (key === 'services' || key === 'pages')) show(key === 'services' ? `services.html?s=${o.slug}` : `page.html?p=${o.slug}`); };
      return d;
    }), el('button', { className: 'btn btn-outline', type: 'button', style: 'justify-self:start', textContent: `Add ${ONE[kind]}`, onclick: () => act(() => { const o = clone(tpl); if (o.slug) o.slug += '-' + (arr.length + 1); arr.push(o); open.add(o); }) }));
  }
  function draw() {
    const top = $('form').scrollTop;
    if (!data.pages) data.pages = [];
    $('tabs').replaceChildren(...Object.entries(TABS).map(([k, n]) => { const b = el('button', { type: 'button', textContent: n, onclick: () => { tab = k; typing = null; draw(); $('form').scrollTop = 0; show({ services: 'services.html', servicesPage: 'services.html', about: 'about.html', contact: 'contact.html' }[k] || 'index.html'); } }); if (k === tab) b.setAttribute('aria-current', 'true'); return b; }));
    const v = data[tab];
    $('form').replaceChildren(el('h2', { textContent: TABS[tab] }), HINTS[tab] ? el('p', { className: 'hint', textContent: HINTS[tab] }) : '', ...(Array.isArray(v) ? [list(v, tab, tab)] : fields(v, tab)));
    $('form').scrollTop = top;
  }

  // --- messages, saving ---
  function say(t, ...buttons) { $('msg').hidden = !t; $('msg').replaceChildren(t || '', ...buttons); }
  const fileText = () => 'window.SITE_CONTENT = ' + JSON.stringify(data, null, 2) + ';\n';
  function problems() {
    for (const k of ['services', 'pages']) { const s = data[k].map(x => x.slug); if (s.some(x => !x)) return `Every item in ${TABS[k]} needs a web address name.`; if (new Set(s).size < s.length) return `Two items in ${TABS[k]} have the same web address name. Give each its own.`; }
  }
  $('download').onclick = () => {
    const a = el('a', { href: URL.createObjectURL(new Blob([fileText()], { type: 'text/javascript' })), download: 'content.js' }); a.click();
    say('Downloaded content.js. Upload it to your repository in place of the old one.' + (Object.keys(pending).length ? ' New pictures are not included. Use Publish to send them.' : ''));
  };

  let auth = null;
  try { auth = JSON.parse(sessionStorage.getItem(AUTH) || localStorage.getItem(AUTH)); } catch {}
  const host = /^([^.]+)\.github\.io$/i.exec(location.hostname);
  $('g-owner').value = auth?.owner || host?.[1] || '';
  $('g-repo').value = auth?.repo || (host ? location.pathname.split('/').filter(x => x && !x.endsWith('.html'))[0] || location.hostname : '');
  $('g-branch').value = auth?.branch || 'main';
  // The website may sit in a folder of the repository: github.io/repository/folder/admin.html
  $('g-folder').value = auth?.folder ?? (host ? location.pathname.split('/').filter(x => x && !x.endsWith('.html')).slice(1).join('/') : '');
  const inFolder = (a, path) => `/contents/${a.folder ? a.folder.split('/').map(encodeURIComponent).join('/') + '/' : ''}${path}`;

  async function gh(a, path, opt = {}) {
    let r;
    try { r = await fetch(`https://api.github.com/repos/${encodeURIComponent(a.owner)}/${encodeURIComponent(a.repo)}${path}`, { ...opt, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${a.token}` } }); }
    catch { throw Object.assign(new Error('GitHub could not be reached. Check your internet connection and try again.'), { status: 0 }); }
    if (!r.ok) throw Object.assign(new Error({ 401: 'GitHub did not accept the token. It may have expired. Create a new one.', 403: 'This token cannot change the repository. Give it Contents: Read and write.', 404: 'Repository, branch or file not found. Check the names, and that the token includes this repository.', 409: 'Someone else published at the same moment. Try again.' }[r.status] || `GitHub reported a problem (${r.status}). Try again in a minute.`), { status: r.status });
    return r.json();
  }
  const toB64 = s => { let o = ''; for (const b of new TextEncoder().encode(s)) o += String.fromCharCode(b); return btoa(o); };
  const fromB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const parse = s => JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
  const readLive = async a => { const f = await gh(a, `${inFolder(a, 'content.js')}?ref=${encodeURIComponent(a.branch)}`); return { sha: f.sha, json: JSON.stringify(parse(fromB64(f.content))) }; };

  $('g-forget').onclick = () => { sessionStorage.removeItem(AUTH); localStorage.removeItem(AUTH); auth = null; $('g-token').value = ''; $('g-err').textContent = 'Saved token removed from this computer.'; };
  $('g-go').onclick = async () => {
    const a = { owner: $('g-owner').value.trim(), repo: $('g-repo').value.trim(), branch: $('g-branch').value.trim() || 'main', folder: $('g-folder').value.trim().replace(/^\/+|\/+$/g, ''), token: $('g-token').value.trim() };
    if (!a.owner || !a.repo || !a.token) { $('g-err').textContent = 'Fill in the username, repository and token.'; return; }
    $('g-go').disabled = true; $('g-err').textContent = '';
    try {
      await readLive(a); auth = a;
      sessionStorage.setItem(AUTH, JSON.stringify(a)); if ($('g-keep').checked) localStorage.setItem(AUTH, JSON.stringify(a));
      $('connect').close(); publish();
    } catch (e) { $('g-err').textContent = e.message; }
    $('g-go').disabled = false;
  };
  $('publish').onclick = () => publish();

  async function publish(force) {
    const bad = problems(); if (bad) return say(bad);
    if (snapshot() === base && !Object.keys(pending).length) return say('There is nothing new to publish.');
    if (!auth) { $('connect').showModal(); return; }
    $('publish').disabled = true; say('Publishing…');
    try {
      const live = await readLive(auth);
      if (live.json !== base && !force) {
        say('The website was changed somewhere else since you opened this editor. Publishing now replaces that version.', el('button', { className: 'btn btn-outline', textContent: 'Replace it', onclick: () => publish(true) }), el('button', { className: 'btn btn-outline', textContent: 'Load the latest version', onclick: () => { act(() => { data = JSON.parse(live.json); base = live.json; pending = {}; }); say('Loaded the latest version. Undo brings your own text back.'); } }));
        return;
      }
      const text = fileText(), sent = snapshot();
      for (const [path, url] of Object.entries(pending)) {
        if (sent.includes(path)) await gh(auth, inFolder(auth, path), { method: 'PUT', body: JSON.stringify({ message: 'Add picture', branch: auth.branch, content: url.split(',')[1] }) }).catch(e => { if (e.status !== 422) throw e; }); // 422: already uploaded by an earlier try
      }
      await gh(auth, inFolder(auth, 'content.js'), { method: 'PUT', body: JSON.stringify({ message: 'Update website content', branch: auth.branch, sha: live.sha, content: toB64(text) }) });
      base = sent; pending = {}; dirtyAsk = false; changed();
      say('Published. The website updates in a minute or two. Refresh the page if you still see the old version.');
    } catch (e) {
      say(e.message);
      if ([401, 403, 404].includes(e.status)) { auth = null; $('g-err').textContent = e.message; $('connect').showModal(); }
    } finally { $('publish').disabled = false; }
  }

  // --- start ---
  draw();
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT));
    if (d && JSON.stringify(d.data) !== base) {
      dirtyAsk = true;
      say('You have unpublished changes from last time.', el('button', { className: 'btn btn-outline', textContent: 'Continue with them', onclick: () => { dirtyAsk = false; past.push(snapshot()); data = d.data; pending = d.pending || {}; draw(); changed(); say(''); } }), el('button', { className: 'btn btn-outline', textContent: 'Discard them', onclick: () => { dirtyAsk = false; localStorage.removeItem(DRAFT); say(''); } }));
    }
  } catch {}
})();
