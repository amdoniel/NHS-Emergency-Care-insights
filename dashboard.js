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
  const percentage = result => result?.total ? 100 * (result.total - result.over) / result.total : null;
  const rate = result => percentage(result) === null ? '—' : percentage(result).toFixed(1) + '%';
  const shortMonth = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
  const labelShort = month => shortMonth.format(new Date(month + '-01T00:00:00Z'));
  const signed = value => value > 0 ? '+' + value.toFixed(1) : value.toFixed(1);

  function create(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function renderChart(target, figures, selectedMonth, isRate) {
    const end = months.indexOf(selectedMonth) + 1;
    const visible = months.slice(Math.max(0, end - 12), end);
    const values = visible.map(month => {
      const result = figures.get(month);
      return isRate ? percentage(result) : result?.total ?? null;
    });
    const max = isRate ? 100 : Math.max(1, ...values.filter(value => value !== null));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 600 185');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('plot');
    const left = 55, right = 585, top = 12, bottom = 158;
    function svgElement(tag, attrs) {
      const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, String(value));
      svg.append(element);
      return element;
    }
    for (const fraction of [0, 0.5, 1]) {
      const y = bottom - fraction * (bottom - top);
      svgElement('line', {x1:left, x2:right, y1:y, y2:y, class:'plot-grid'});
      const label = svgElement('text', {x:left - 8, y:y + 4, 'text-anchor':'end', class:'plot-label'});
      label.textContent = isRate ? (fraction * 100) + '%' : (max * fraction / 1000000).toFixed(1) + 'm';
    }
    const step = (right - left) / Math.max(1, visible.length);
    let path = '';
    values.forEach((value, index) => {
      if (value === null) { path += ' '; return; }
      const x = left + step * (index + 0.5);
      const y = bottom - (value / max) * (bottom - top);
      if (isRate) {
        path += (index && values[index - 1] !== null ? ' L ' : ' M ') + x + ' ' + y;
      } else {
        svgElement('rect', {x:x - step * .32, y, width:step * .64, height:bottom - y,
          class: visible[index] === selectedMonth ? 'plot-bar selected' : 'plot-bar'});
      }
    });
    if (isRate && path) {
      svgElement('path', {d:path, class:'plot-line'});
      values.forEach((value, index) => {
        if (value === null) return;
        svgElement('circle', {cx:left + step * (index + .5), cy:bottom - value / max * (bottom - top),
          r:visible[index] === selectedMonth ? 4.5 : 3, class:'plot-dot'});
      });
    }
    const buttons = create('div', 'plot-buttons');
    visible.forEach((month, index) => {
      const button = create('button', 'plot-button');
      button.type = 'button';
      button.setAttribute('aria-label', monthLabel(month) + ': ' +
        (values[index] === null ? 'Unavailable' : isRate ? values[index].toFixed(1) + '%' : number.format(values[index]) + ' attendances'));
      button.setAttribute('aria-pressed', String(month === selectedMonth));
      button.addEventListener('click', () => {
        byId('month').value = month;
        render();
        target.querySelector('[aria-pressed="true"]')?.focus();
      });
      buttons.append(button);
    });
    const plot = create('div', 'plot-wrap');
    plot.append(svg, buttons);
    const axis = create('div', 'time-axis');
    const first = visible[0], last = visible[visible.length - 1];
    axis.append(create('span', '', monthLabel(first)), create('span', '', first === last ? '' : monthLabel(last)));
    const selected = figures.get(selectedMonth);
    const selectedText = create('p', 'chart-selection', monthLabel(selectedMonth) + ': ' +
      (selected ? isRate ? rate(selected) : number.format(selected.total) + ' attendances' : 'Unavailable'));
    target.replaceChildren(selectedText, plot, axis);
  }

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

  function renderBenchmark(provider, month) {
    const target = byId('benchmark');
    target.replaceChildren();
    if (!provider) {
      target.textContent = 'Select a provider to compare benchmarks for the selected month.';
      return;
    }
    const own = rows.filter(row => row[0] === month && row[1] === provider);
    const total = own.reduce((sum, row) => sum + row[3], 0);
    if (!own.length || !total) {
      target.textContent = 'No reported attendances for this provider and month.';
      return;
    }
    let peerTotal = 0, peerWithin = 0, expected = 0;
    const breakdown = [];
    for (const [, , department, visits, over] of own) {
      const peerRows = rows.filter(row => row[0] === month && row[1] !== provider && row[2] === department);
      const peerVisits = peerRows.reduce((sum, row) => sum + row[3], 0);
      const peerCompleted = peerRows.reduce((sum, row) => sum + row[3] - row[4], 0);
      peerTotal += peerVisits;
      peerWithin += peerCompleted;
      if (visits && !peerVisits) {
        target.textContent = 'A department benchmark is unavailable for this provider and month.';
        return;
      }
      if (visits) {
        const peerRate = peerCompleted / peerVisits;
        expected += visits * peerRate;
        breakdown.push([department, visits, peerRate]);
      }
    }
    if (!peerTotal) {
      target.textContent = 'The rest-of-England benchmark is unavailable.';
      return;
    }
    const completed = own.reduce((sum, row) => sum + row[3] - row[4], 0);
    const providerRate = 100 * completed / total;
    const overallPeer = 100 * peerWithin / peerTotal;
    const adjustedPeer = 100 * expected / total;
    const overallGap = providerRate - overallPeer;
    const adjustedGap = providerRate - adjustedPeer;
    const title = create('h3', '', providers[provider] + ' · ' + monthLabel(month));
    const definition = create('p', 'benchmark-note', 'All department types, including booked attendances. England excludes the selected provider.');
    const comparison = create('div', 'comparison-chart');
    comparison.setAttribute('role', 'img');
    comparison.setAttribute('aria-label', 'Provider ' + providerRate.toFixed(1) + '%, rest of England ' + overallPeer.toFixed(1) + '%, department-mix benchmark ' + adjustedPeer.toFixed(1) + '%.');
    for (const [label, value, colour] of [
      ['Provider', providerRate, 'provider'],
      ['Rest of England', overallPeer, 'england'],
      ['Department mix', adjustedPeer, 'mix'],
    ]) {
      const row = create('div', 'comparison-row');
      const bar = create('span', 'comparison-track');
      const fill = create('span', 'comparison-fill ' + colour);
      fill.style.width = value + '%';
      bar.append(fill);
      row.append(create('span', '', label), bar, create('strong', '', value.toFixed(1) + '%'));
      comparison.append(row);
    }
    const scale = create('div', 'comparison-scale');
    scale.append(create('span', '', '0%'), create('span', '', '100%'));
    const explanation = create('p', 'benchmark-note',
      'Overall gap: ' + signed(overallGap) + ' percentage points. Department-mix gap: ' +
      signed(adjustedGap) + ' percentage points. ' +
      (overallGap * adjustedGap < 0 ? 'The provider switches sides of the benchmark.' : 'The provider remains on the same side or is level with a benchmark.'));
    const heading = create('h4', '', 'Department mix behind the benchmark');
    const table = document.createElement('table');
    const header = table.createTHead().insertRow();
    for (const text of ['Department', 'Provider attendances', 'Provider share', 'Rest of England within 4h']) {
      const th = create('th', '', text); th.scope = 'col'; header.append(th);
    }
    const body = table.createTBody();
    for (const [department, visits, peerRate] of breakdown) {
      const row = body.insertRow();
      for (const value of [department, number.format(visits), (100 * visits / total).toFixed(1) + '%', (100 * peerRate).toFixed(1) + '%']) {
        row.insertCell().textContent = value;
      }
    }
    const tableWrap = create('div', 'table-region');
    tableWrap.append(table);
    const source = create('a', '', 'NHS England source for ' + monthLabel(month));
    source.href = sources[month];
    const note = create('p', 'footnote', 'The mix benchmark is a descriptive comparison, not an adjustment for patient severity. Pilot months are January–March 2026.');
    target.append(title, definition, comparison, scale, explanation, heading, tableWrap, source, note);
  }

  function render() {
    const month = byId('month').value;
    const type = byId('type').value;
    const provider = byId('provider').value;
    const national = series('', type);
    const selected = national.get(month);
    const category = type || 'All department types';
    const previous = national.get(months[months.indexOf(month) - 1]);
    const currentRate = percentage(selected);
    const previousRate = percentage(previous);
    byId('attendances').textContent = number.format(selected.total);
    byId('performance').textContent = rate(selected);
    byId('breaches').textContent = number.format(selected.over);
    byId('attendance-change').textContent = previous?.total
      ? signed(100 * (selected.total - previous.total) / previous.total) + '% vs previous month'
      : 'Includes booked appointments';
    byId('performance-change').textContent = currentRate !== null && previousRate !== null
      ? signed(currentRate - previousRate) + ' pp vs previous month'
      : 'Share admitted, transferred or discharged';
    byId('breach-share').textContent = currentRate === null
      ? 'No recorded attendances'
      : (100 - currentRate).toFixed(1) + '% of attendances';
    byId('study-period').textContent = month <= '2025-12' ? 'Research study period' : 'Pilot period';
    renderBenchmark(provider, month);
    byId('provider-scope').textContent = 'Department filter: ' + category + '.';
    renderChart(byId('trend'), national, month, false);
    renderChart(byId('performance-trend'), national, month, true);
    renderTable(byId('national-table'), national, null, 'England · ' + category);

    if (provider) {
      renderTable(byId('provider-table'), series(provider, type), national,
        providers[provider] + ' · ' + category);
    } else {
      byId('provider-table').textContent = 'Select a provider to see monthly figures.';
    }
  }

  function markNavigation() {
    const location = window.location.hash || '#overview';
    for (const link of document.querySelectorAll('nav a')) {
      if (link.hash === location) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  const first = months[0];
  const last = months[months.length - 1];
  byId('coverage').textContent = first === last ? monthLabel(last)
    : (first.slice(0, 4) === last.slice(0, 4) ? monthLabel(first).slice(0, -5) : monthLabel(first)) +
      ' to ' + monthLabel(last);
  window.addEventListener('hashchange', markNavigation);
  markNavigation();
  for (const month of months) byId('month').add(new Option(monthLabel(month), month));
  byId('month').value = months[months.length - 1];
  for (const [code, name] of Object.entries(providers)) {
    byId('provider').add(new Option(name + ' (' + code + ')', code));
  }
  for (const id of ['month', 'type', 'provider']) byId(id).addEventListener('change', render);
  render();
})();
