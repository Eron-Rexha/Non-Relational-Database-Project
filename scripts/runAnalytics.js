const { getDb, closeDb } = require('../src/db');
const analytics = require('../src/analytics');

const queries = {
  carriers: db => analytics.flightsByCarrier(db, 10),
  airports: db => analytics.busiestAirports(db, 10),
  routes: db => analytics.commonRoutes(db, 10),
  weekdays: db => analytics.delaysByDayOfWeek(db),
  carrierDelays: db => analytics.delayRankingByCarrier(db, 10),
  routeDelays: db => analytics.delayedRoutes(db, 10),
  states: db => analytics.delaysByOriginState(db, 10)
};

async function main() {
  const db = await getDb();
  const selected = process.argv[2] || 'all';
  const names = selected === 'all' ? Object.keys(queries) : [selected];

  for (const name of names) {
    if (!queries[name]) {
      throw new Error(`Unknown analytics query "${name}". Use one of: ${Object.keys(queries).join(', ')}, all.`);
    }
    const results = await queries[name](db);
    console.log(`\n${name.toUpperCase()}`);
    console.table(results);
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(closeDb);
