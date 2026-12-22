/* Draws every page from content.js. To change words, use admin.html rather than this file. */
(() => {
  const app = document.getElementById('app');
  const page = document.body.dataset.page;
  const query = new URLSearchParams(location.search);
  document.documentElement.classList.add('js');

  let images = {}; // unpublished pictures, sent by the editor preview
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const text = v => esc(v).replace(/\n/g, '<br>');
  const url = v => { // only ordinary links: web, email, phone, or a page of this site
    v = String(v ?? '').trim();
    return /^(https?:|mailto:|tel:)/i.test(v) || !/^[^/?#]*:/.test(v) ? esc(v) : '#';
  };
  const src = v => esc(images[v] || (/^\s*(javascript|data|vbscript):/i.test(v) ? '' : v));
  const p = (v, cls) => v ? `<p${cls ? ` class="${cls}"` : ''}>${text(v)}</p>` : '';
  const btn = (b, cls) => b && b.label ? `<a class="btn ${cls}" href="${url(b.link)}">${esc(b.label)}</a>` : '';
  const TONES = ['red', 'indigo', 'yellow', 'sky', 'deep'];
  const tone = c => 'tone-' + (TONES.includes(c) ? c : 'sky') + (['red', 'indigo', 'deep'].includes(c) ? ' on-dark' : '');
  const krama = '<div class="krama" aria-hidden="true"></div>';
  const live = s => s && s.visible !== false;

  const table = (cols, rows) => !rows || !rows.length ? '' : `<div class="table-wrap"><table class="data"><thead><tr>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map((c, i) => `<td${/^\$[\d,–-]+$/.test(r[i]) ? ' class="num"' : ''} data-label="${esc(c)}">${text(r[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const steps = list => `<ol class="steps">${list.map(s => `<li>${text(s)}</li>`).join('')}</ol>`;
  const block = b => `<section class="block split"><h2>${esc(b.heading)}</h2><div class="body">${p(b.text)}${b.items && b.items.length ? (b.numbered ? steps(b.items) : `<ul>${b.items.map(i => `<li>${text(i)}</li>`).join('')}</ul>`) : ''}${b.table ? table(b.table.columns, b.table.rows) : ''}</div></section>`;
  const panels = list => `<div class="grid">${list.filter(live).map(s => `<a class="panel ${tone(s.color)}" href="services.html?s=${encodeURIComponent(s.slug)}"><span class="status">${esc(s.status)}</span><h3>${esc(s.name)}</h3><p>${text(s.short)}</p><span class="more">See details</span></a>`).join('')}</div>`;
  const pageHead = (title, body, cls = '', extra = '', status = '') => `<div class="page-head ${cls}"><div class="wrap">${extra}${status ? `<span class="status">${esc(status)}</span>` : ''}<h1>${text(title)}</h1>${p(body, 'lead')}</div></div>${krama}`;
  const picture = (o, cls = '') => o.image ? `<img class="${cls}" src="${src(o.image)}" alt="${esc(o.imageAlt)}">` : '';

  function header(c) {
    const here = location.pathname.split('/').pop() || 'index.html';
    const full = here + location.search;
    return `<a class="skip" href="#main">Skip to content</a><header class="top"><div class="wrap"><a class="brand" href="index.html"><b>${esc(c.site.name)}</b><span>${esc(c.site.fullName)}</span></a><button class="burger btn btn-outline" type="button" aria-expanded="false" aria-controls="menu">Menu</button><nav id="menu" aria-label="Main"><ul>${c.menu.map(m => `<li><a href="${url(m.link)}"${m.link === full ? ' aria-current="page"' : ''}>${esc(m.label)}</a></li>`).join('')}</ul></nav></div></header>`;
  }
  function cta(c) {
    return `<section class="tone-red on-dark cta band"><div class="wrap"><div class="copy"><h2>${text(c.contact.title)}</h2>${p(c.contact.text)}</div><div class="btns"><a class="btn btn-accent" href="contact.html">Contact us</a></div></div></section>`;
  }
  function footer(c) {
    const links = [['Facebook', c.contact.facebook], ['LinkedIn', c.contact.linkedin], ['Academic journal', c.contact.journal]].filter(l => l[1]);
    return `<footer class="on-dark"><div class="wrap"><div class="copy"><b>${esc(c.site.name)}</b><p>${text(c.site.fullName)}</p>${p(c.site.footer)}${p(c.site.copyright)}</div><nav aria-label="Footer"><ul>${c.menu.map(m => `<li><a href="${url(m.link)}">${esc(m.label)}</a></li>`).join('')}</ul></nav>${links.length ? `<ul class="links">${links.map(l => `<li><a href="${url(l[1])}">${l[0]}</a></li>`).join('')}</ul>` : ''}</div></footer>`;
  }

  const views = {
    index(c) {
      const h = c.home, k = h.course;
      const illustrated = /\.svg$/i.test(h.hero.image || '');
      let o = `<section class="hero on-dark${illustrated ? '' : ' photo'}"><div class="wrap"><div class="copy"><h1>${text(h.hero.title)}</h1>${p(h.hero.text, 'lead')}<div class="btns">${btn(h.hero.button, 'btn-accent')}${btn(h.hero.button2, 'btn-ghost')}</div></div></div>${picture(h.hero, 'scene')}</section>`;
      if (live(h.notice) && h.notice.text) o += `<aside class="notice"><div class="wrap">${p(h.notice.text)}</div></aside>`;
      if (live(h.services)) o += `<section class="band"><div class="wrap"><div class="head"><h2>${text(h.services.title)}</h2>${p(h.services.text, 'lead')}</div>${panels(c.services)}</div></section>`;
      if (live(k)) o += `${krama}<section class="band tone-indigo on-dark course"><div class="wrap"><div class="head"><h2>${text(k.title)}</h2>${p(k.subtitle, 'lead')}${p(k.text)}</div>${steps(k.weeks)}<dl class="facts">${k.facts.map(f => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}</dl><div class="btns">${btn(k.button, 'btn-accent')}</div></div></section>`;
      if (live(h.cycle)) o += `<section class="band cycle"><div class="wrap"><div class="head"><h2>${text(h.cycle.title)}</h2>${p(h.cycle.text, 'lead')}</div>${steps(h.cycle.steps)}${p(h.cycle.note, 'small')}</div></section>`;
      if (live(h.japan)) o += `<section class="band pale"><div class="wrap split"><div class="head"><h2>${text(h.japan.title)}</h2>${p(h.japan.text)}</div>${table(h.japan.columns, h.japan.rows)}</div></section>`;
      if (live(h.updates) && h.updates.items.length) o += `<section class="band"><div class="wrap"><div class="head"><h2>${text(h.updates.title)}</h2></div><div class="updates">${h.updates.items.map(u => `<article>${picture(u)}<time>${esc(u.date)}</time><h3>${u.link ? `<a href="${url(u.link)}">${esc(u.title)}</a>` : esc(u.title)}</h3>${p(u.text)}</article>`).join('')}</div></div></section>`;
      return o + cta(c);
    },
    services(c) {
      const s = c.services.find(x => x.slug === query.get('s') && live(x));
      if (!s) return pageHead(c.servicesPage.title, c.servicesPage.text) + `<section class="band"><div class="wrap">${panels(c.services)}</div></section>` + cta(c);
      document.title = `${s.name} – ${c.site.name}`;
      return pageHead(s.name, s.intro, tone(s.color), '<a class="back" href="services.html">All services</a>', s.status) + `<div class="wrap">${s.image ? `<div style="padding-top:48px">${picture(s)}</div>` : ''}${s.blocks.map(block).join('')}${s.note ? `<div class="fine">${p(s.note)}</div>` : ''}</div>` + cta(c);
    },
    about(c) {
      const a = c.about, t = a.team;
      return pageHead(a.title, a.text) + `<div class="vm"><div class="tone-indigo"><h2>${text(a.vision.title)}</h2>${p(a.vision.text, 'lead')}</div><div class="tone-yellow"><h2>${text(a.mission.title)}</h2>${p(a.mission.text, 'lead')}</div></div><div class="wrap">${a.blocks.map(block).join('')}</div>` +
        (live(t) ? `<section class="band pale"><div class="wrap"><div class="head"><h2>${text(t.title)}</h2>${p(t.text)}</div><div class="people">${t.people.map(m => `<article>${m.image ? `<img src="${src(m.image)}" alt="${esc(m.name)}">` : ''}<h3>${esc(m.name || m.role)}</h3>${m.name ? `<strong>${esc(m.role)}</strong>` : ''}${p(m.text)}</article>`).join('')}</div></div></section>` : '') + cta(c);
    },
    contact(c) {
      const k = c.contact;
      const rows = [['Email', k.email, 'mailto:' + k.email], ['Phone', k.phone, 'tel:' + String(k.phone).replace(/[^+\d]/g, '')], ['Address', k.address], ['Facebook', k.facebook, k.facebook], ['LinkedIn', k.linkedin, k.linkedin], ['Academic journal', k.journal, k.journal]].filter(r => r[1]);
      const field = (id, label, tag, extra = '') => `<label class="field" for="${id}">${label}${tag === 'textarea' ? `<textarea id="${id}" required></textarea>` : `<input id="${id}" ${extra}>`}</label>`;
      return pageHead(k.title, k.text) + `<section class="band"><div class="wrap split"><div class="body">${k.email || k.phone ? '' : p(k.comingSoon)}<dl class="contact-list">${rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[2] ? `<a href="${url(r[2])}">${esc(r[1])}</a>` : text(r[1])}</dd></div>`).join('')}</dl></div>` +
        (k.email ? `<form id="enquiry"><h2>${text(k.formTitle)}</h2>${field('f-name', 'Your name', 'input', 'required autocomplete="name"')}${field('f-org', 'School or organisation', 'input', 'autocomplete="organization"')}<label class="field" for="f-about">What is it about?<select id="f-about">${c.services.filter(live).map(s => `<option>${esc(s.name)}</option>`).join('')}<option>Something else</option></select></label>${field('f-msg', 'Your message', 'textarea')}<button class="btn btn-main">Write email</button>${p(k.formNote)}</form>` : '') + '</div></section>';
    },
    page(c) {
      const g = (c.pages || []).find(x => x.slug === query.get('p') && live(x));
      if (!g) return pageHead('Page not found', 'This page may have been moved or removed.') + cta(c);
      document.title = `${g.title} – ${c.site.name}`;
      return pageHead(g.title, g.intro) + `<div class="wrap">${g.image ? `<div style="padding-top:48px">${picture(g)}</div>` : ''}${g.blocks.map(block).join('')}</div>` + cta(c);
    }
  };

  function render(c) {
    const vars = { main: '--krama-red', dark: '--krama-deep', support: '--indigo', accent: '--palm-yellow', pale: '--sky' };
    for (const k in vars) if (/^#[0-9a-f]{6}$/i.test(c.colors?.[k] || '')) document.documentElement.style.setProperty(vars[k], c.colors[k]);
    if (page === 'index') document.title = `${c.site.name} – ${c.site.fullName}`;
    document.querySelector('meta[name=description]').content = c.site.description;
    app.innerHTML = header(c) + `<main id="main">${views[page](c)}</main>` + footer(c);
    const burger = app.querySelector('.burger'), menu = app.querySelector('#menu');
    burger.onclick = () => burger.setAttribute('aria-expanded', menu.classList.toggle('open'));
    const form = app.querySelector('#enquiry');
    if (form) form.onsubmit = e => {
      e.preventDefault();
      const v = id => document.getElementById(id).value;
      location.href = `mailto:${c.contact.email}?subject=${encodeURIComponent('Enquiry: ' + v('f-about'))}&body=${encodeURIComponent(`${v('f-msg')}\n\n${v('f-name')}\n${v('f-org')}`)}`;
    };
  }

  render(window.SITE_CONTENT);

  // Live preview inside the editor
  if (parent !== window) {
    addEventListener('message', e => {
      if (e.source !== parent || e.origin !== location.origin || !e.data || !e.data.ceii) return;
      images = e.data.images || {};
      const y = scrollY; render(e.data.ceii); scrollTo({ top: y, behavior: 'instant' });
    });
    parent.postMessage({ ready: true }, location.origin === 'null' ? '*' : location.origin);
  }
})();
