const labels = {
  carriers: 'Flights grouped by carrier with average departure and arrival delay.',
  airports: 'Airports ranked by total origin and destination traffic.',
  routes: 'Most common origin-destination pairs.',
  weekdays: 'Flight volume and delays grouped by day of week.',
  carrierDelays: 'Carriers with the highest average arrival delay.',
  routeDelays: 'Routes with the highest average arrival delay.',
  states: 'Average delay by origin state.'
};

const columns = {
  carriers: ['carrier', 'flights', 'avgDepartureDelay', 'avgArrivalDelay'],
  airports: ['airportId', 'name', 'city', 'state', 'totalFlights'],
  routes: ['route', 'originCity', 'destinationCity', 'flights', 'avgArrivalDelay'],
  weekdays: ['dayOfWeek', 'flights', 'avgDepartureDelay', 'avgArrivalDelay'],
  carrierDelays: ['carrier', 'flights', 'avgDepartureDelay', 'avgArrivalDelay'],
  routeDelays: ['route', 'originState', 'destinationState', 'flights', 'avgArrivalDelay'],
  states: ['originState', 'flights', 'avgDepartureDelay', 'avgArrivalDelay']
};

async function loadHealth() {
  const res = await fetch('/api/health');
  const data = await res.json();
  document.getElementById('status').textContent = `${data.flights} flights | ${data.airports} airports`;
}

async function loadAnalytics(type) {
  document.getElementById('summary').textContent = labels[type];
  const body = document.getElementById('tableBody');
  body.innerHTML = '<tr><td class="loading" colspan="6">Loading...</td></tr>';
  const res = await fetch(`/api/analytics/${type}?limit=8`);
  const payload = await res.json();
  if (!res.ok) throw new Error(payload.error || 'Analytics request failed');
  renderTable(type, payload.results || []);
}

function renderTable(type, rows) {
  const head = document.getElementById('tableHead');
  const body = document.getElementById('tableBody');
  const keys = columns[type];
  head.innerHTML = `<tr>${keys.map(key => `<th>${formatHeading(key)}</th>`).join('')}</tr>`;
  body.innerHTML = rows.length
    ? rows.map(row => `<tr>${keys.map(key => `<td>${formatValue(row[key])}</td>`).join('')}</tr>`).join('')
    : `<tr><td class="loading" colspan="${keys.length}">No results</td></tr>`;
}

function formatHeading(key) {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, char => char.toUpperCase());
}

function formatValue(value) {
  if (value === undefined || value === null) return '';
  return typeof value === 'number' ? value.toLocaleString() : value;
}

document.getElementById('analyticsType').addEventListener('change', event => {
  loadAnalytics(event.target.value).catch(error => {
    document.getElementById('summary').textContent = error.message;
  });
});

loadHealth().catch(error => document.getElementById('status').textContent = error.message);
loadAnalytics('carriers');
