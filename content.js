// Shows the About us, routes, fleet and photos saved in the staff portal.
// If they can't load (e.g. on GitHub Pages), the content written in the page stays.
(function () {
  const lists = {
    about: document.getElementById('about-text'),
    routes: document.getElementById('routes-list'),
    fleet: document.getElementById('fleet-list'),
    photos: document.getElementById('photos-list'),
    staff: document.getElementById('staff-list'),
    partners: document.getElementById('partners-list'),
  };
  if (!Object.values(lists).some(Boolean)) return;

  const el = (tag, props = {}, kids = []) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'text') e.textContent = v;
      else e.setAttribute(k, v);
    }
    for (const kid of kids) e.append(kid);
    return e;
  };
  const okSrc = s => /^(images\/[A-Za-z0-9_\/.-]+|api\/img\/[a-z0-9-]+)$/.test(s);
  const limit = (box, items) => {
    const n = parseInt(box.dataset.limit, 10);
    return n > 0 ? items.slice(0, n) : items;
  };

  const render = {
    about(box, paras) {
      box.replaceChildren(...paras.map(p => el('p', { text: p })));
    },
    routes(box, routes) {
      box.replaceChildren(...limit(box, routes).map(r =>
        el('div', { class: 'row route' }, [el('div', { class: 'key', text: r.num }), el('p', { text: [r.from, r.to].filter(Boolean).join(' – ') })])));
    },
    fleet(box, buses) {
      box.replaceChildren(...limit(box, buses).filter(b => okSrc(b.src)).map(b => {
        const cls = b.crop === 'garage' ? 'crop' : b.crop === 'garage-tall' ? 'crop tall' : 'crop whole';
        return el('figure', {}, [
          el('div', { class: cls }, [el('img', { src: b.src, alt: b.name, loading: 'lazy' })]),
          el('figcaption', { text: b.name }),
        ]);
      }));
    },
    photos(box, photos) {
      box.replaceChildren(...limit(box, photos).filter(p => okSrc(p.src)).map(p => {
        const kids = [el('img', { src: p.src, alt: p.alt || p.caption || 'Noves bus photo', loading: 'lazy' })];
        if (p.caption) kids.push(el('span', { text: p.caption }));
        return el('a', { href: p.src, target: '_blank' }, kids);
      }));
    },
    partners(box, list) {
      // If any partner has a logo, leave a gap for the others so all names line up.
      const anyLogo = list.some(p => p.logo && okSrc(p.logo));
      box.replaceChildren(...list.map(p => {
        const kids = [];
        if (p.logo && okSrc(p.logo)) kids.push(el('img', { src: p.logo, alt: '', loading: 'lazy' }));
        else if (anyLogo) kids.push(el('span', { class: 'logo-gap' }));
        kids.push(el('span', { text: p.name }));
        return el('div', p.logo ? { class: 'has-logo' } : {}, kids);
      }));
    },
    staff(box, roles) {
      const groups = [];
      for (const r of roles) {
        let g = groups.find(x => x.name === r.group);
        if (!g) groups.push(g = { name: r.group, roles: [] });
        g.roles.push(r);
      }
      box.replaceChildren(...groups.map(g => el('div', { class: 'group' }, [
        el('h3', { class: 'title', text: g.name }),
        el('div', { class: 'list' }, g.roles.map(r => el('div', { class: 'row' }, [
          el('div', { class: 'key' }, [r.role, ...r.people.map(p => el('span', { class: 'who' }, [p.name + (p.user ? ' ' : ''), ...(p.user ? [el('em', { text: '@' + p.user })] : [])]))]),
          el('p', { text: r.desc }),
        ]))),
      ])));
    },
  };

  fetch('api/content')
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (!data) return;
      for (const [key, box] of Object.entries(lists)) {
        if (box && Array.isArray(data[key]) && data[key].length) render[key](box, data[key]);
      }
    })
    .catch(() => {});
})();
