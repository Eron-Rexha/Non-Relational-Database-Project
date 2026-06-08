const { getDb, closeDb } = require('../src/db');

const airports = [
  { airportId: 10397, code: 'ATL', name: 'Hartsfield-Jackson Atlanta International', city: 'Atlanta', state: 'GA' },
  { airportId: 11298, code: 'DFW', name: 'Dallas/Fort Worth International', city: 'Dallas-Fort Worth', state: 'TX' },
  { airportId: 12478, code: 'JFK', name: 'John F. Kennedy International', city: 'New York', state: 'NY' },
  { airportId: 12892, code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', state: 'CA' },
  { airportId: 13930, code: 'ORD', name: 'Chicago O Hare International', city: 'Chicago', state: 'IL' }
];

const byId = Object.fromEntries(airports.map(airport => [airport.airportId, airport]));
const rawFlights = [
  [1, 1, 'DL', 10397, 11298, 5, 3], [1, 1, 'AA', 11298, 12478, 11, 18],
  [2, 2, 'DL', 10397, 13930, -2, 1], [2, 2, 'UA', 13930, 12892, 21, 34],
  [3, 3, 'AA', 11298, 12892, 7, 9], [3, 3, 'B6', 12478, 12892, 16, 22],
  [4, 4, 'DL', 10397, 11298, 0, -4], [5, 5, 'UA', 13930, 10397, 26, 19],
  [6, 6, 'B6', 12478, 10397, 8, 13], [7, 7, 'AA', 12892, 11298, 12, 15]
];

function makeFlight(row, index) {
  const [dayOfMonth, dayOfWeek, carrier, originAirportId, destAirportId, depDelay, arrDelay] = row;
  const origin = byId[originAirportId];
  const destination = byId[destAirportId];
  return { flightNumber: index + 1, dayOfMonth, dayOfWeek, carrier, originAirportId, destAirportId, depDelay, arrDelay, origin, destination };
}

async function main() {
  const db = await getDb();
  await db.collection('flights').deleteMany({});
  await db.collection('airports').deleteMany({});
  await db.collection('airports').insertMany(airports);
  await db.collection('flights').insertMany(rawFlights.map(makeFlight));
  await db.collection('flights').createIndexes([
    { key: { carrier: 1 } },
    { key: { originAirportId: 1 } },
    { key: { destAirportId: 1 } },
    { key: { dayOfWeek: 1 } },
    { key: { 'origin.state': 1 } },
    { key: { arrDelay: -1 } },
    { key: { originAirportId: 1, destAirportId: 1 } }
  ]);
  await db.collection('airports').createIndex({ airportId: 1 }, { unique: true });
  console.log('Seeded sample aviation analytics data.');
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(closeDb);
