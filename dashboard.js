(() => {
  const byId = id => document.getElementById(id);
  if (typeof dashboardData === 'undefined') {
    byId('dashboard-error').hidden = false;
    return;
  }

  const { sources, providers, rows } = dashboardData;
  const months = Object.keys(sources);
  const number = new Intl.NumberFormat('en-GB');
  const date = new Intl.DateTimeFormat('en-GB', {
    month: 'long', year: 'numeric', timeZone: 'UTC',
  });
  const monthLabel = month => date.format(new Date(month + '-01T00:00:00Z'));
  const rate = result => result?.total ? (100 * (1 - result.over / result.total)).toFixed(1) + '%' : '—';

  function series(provider, type) {
    const totals = new Map();
    for (const [month, code, department, total, over] of rows) {
      if ((provider && provider !== code) || (type && type !== department)) continue;
      const result = totals.get(month) ?? { total: 0, over: 0 };
      result.total += total;
      result.over += over;
      totals.set(month, result);
    }
    return totals;
  }

  function renderTable(target, figures, national, caption) {
    const table = document.createElement('table');
    table.createCaption().textContent = caption;
    const headings = ['Month', 'Attendances', 'Over 4h', 'Within 4h'];
    if (national) headings.push('England within 4h');
    headings.push('Source');
    const head = table.createTHead().insertRow();
    for (const label of headings) {
      const heading = document.createElement('th');
      heading.scope = 'col';
      heading.textContent = label;
      head.append(heading);
    }

    const body = table.createTBody();
    for (const month of months) {
      const result = figures.get(month);
      const row = body.insertRow();
      const values = [
        monthLabel(month), result ? number.format(result.total) : 'Unavailable',
        result ? number.format(result.over) : '—', rate(result),
      ];
      if (national) values.push(rate(national.get(month)));
      for (const value of values) row.insertCell().textContent = value;
      const source = document.createElement('a');
      source.href = sources[month];
      source.textContent = 'NHS England';
      source.setAttribute('aria-label', 'NHS England source for ' + monthLabel(month));
      row.insertCell().append(source);
    }
    target.replaceChildren(table);
  }

  function render() {
    const month = byId('month').value;
    const type = byId('type').value;
    const provider = byId('provider').value;
    const national = series('', type);
    const selected = national.get(month);
    const category = type || 'All department types';
    byId('period').textContent = monthLabel(month);
    byId('attendances').textContent = number.format(selected.total);
    byId('performance').textContent = rate(selected);
    renderTable(byId('national-table'), national, null, 'England · ' + category);

    const scale = Math.max(1, ...[...national.values()].map(result => result.total));
    byId('trend').replaceChildren(...months.map(period => {
      const total = national.get(period)?.total ?? 0;
      const row = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = monthLabel(period);
      const bar = document.createElement('span');
      bar.className = 'bar';
      bar.style.setProperty('--length', (100 * total / scale) + '%');
      bar.setAttribute('aria-hidden', 'true');
      const count = document.createElement('strong');
      count.textContent = number.format(total);
      row.append(label, bar, count);
      return row;
    }));

    if (provider) {
      renderTable(byId('provider-table'), series(provider, type), national,
        providers[provider] + ' · ' + category);
    } else {
      byId('provider-table').textContent = 'Select a provider to see monthly figures.';
    }
  }

  for (const month of months) byId('month').add(new Option(monthLabel(month), month));
  byId('month').value = months[months.length - 1];
  for (const [code, name] of Object.entries(providers)) {
    byId('provider').add(new Option(name + ' (' + code + ')', code));
  }
  for (const id of ['month', 'type', 'provider']) byId(id).addEventListener('change', render);
  render();
})();
