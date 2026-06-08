const fs = require('fs');
const path = require('path');
const { parse } = require('@fast-csv/parse');
const { getDb, closeDb } = require('../src/db');

const projectRoot = path.join(__dirname, '..');
const rawDir = path.join(projectRoot, 'data', 'raw');

function findCsv(filename) {
  const candidates = [
    path.join(rawDir, filename),
    path.join(projectRoot, filename)
  ];
  return candidates.find(file => fs.existsSync(file));
}

const airportsFile = findCsv('airports.csv');
const flightsFile = findCsv('flights.csv');

function asNumber(value) {
  if (value === undefined || value === null || value === '') return null;
  const number = Number(value);
  return Number.isNaN(number) ? null : number;
}

function readCsv(file) {
  return collectCsvRows(file);
}

async function importFlights(db, flightsFile, airportsById, batchSize = 1000) {
  let imported = 0;
  let skipped = 0;
  let index = 0;
  let batch = [];

  async function flush() {
    if (!batch.length) return;
    const rows = batch;
    batch = [];
    await db.collection('flights').insertMany(rows, { ordered: false });
    imported += rows.length;
  }

  const stream = fs.createReadStream(flightsFile).pipe(parse({ headers: true, ignoreEmpty: true, trim: true }));
  for await (const row of stream) {
    const flight = normalizeFlight(row, airportsById, index);
    index += 1;
    if (flight.originAirportId === null || flight.destAirportId === null) {
      skipped += 1;
      continue;
    }
    batch.push(flight);
    if (batch.length >= batchSize) await flush();
  }

  await flush();
  return { imported, skipped };
}

async function collectCsvRows(file) {
  const rows = [];
  const stream = fs.createReadStream(file).pipe(parse({ headers: true, ignoreEmpty: true, trim: true }));
  for await (const row of stream) rows.push(row);
  return rows;
}

function normalizeAirport(row) {
  return {
    airportId: asNumber(row.airport_id || row.AirportID || row.AIRPORT_ID || row.AirportId),
    code: row.code || row.IATA || row.IATA_CODE || row.airport || row.Airport || '',
    name: row.name || row.Name || row.AIRPORT || row.airport || '',
    city: row.city || row.City || row.CITY || '',
    state: row.state || row.State || row.STATE || ''
  };
}

function normalizeFlight(row, airportsById, index) {
  const originAirportId = asNumber(row.OriginAirportID || row.originAirportId);
  const destAirportId = asNumber(row.DestAirportID || row.destAirportId);
  const origin = airportsById.get(originAirportId) || { airportId: originAirportId };
  const destination = airportsById.get(destAirportId) || { airportId: destAirportId };
  return {
    flightNumber: asNumber(row.FlightNum || row.FlightNumber) || index + 1,
    dayOfMonth: asNumber(row.DayofMonth || row.DayOfMonth),
    dayOfWeek: asNumber(row.DayOfWeek),
    carrier: row.Carrier || row.carrier || 'UNKNOWN',
    originAirportId,
    destAirportId,
    depDelay: asNumber(row.DepDelay),
    arrDelay: asNumber(row.ArrDelay),
    origin: { airportId: origin.airportId, code: origin.code, name: origin.name, city: origin.city, state: origin.state },
    destination: { airportId: destination.airportId, code: destination.code, name: destination.name, city: destination.city, state: destination.state }
  };
}

async function main() {
  if (!airportsFile || !flightsFile) {
    throw new Error('Place airports.csv and flights.csv in data/raw or in the project root before running import.');
  }
  const db = await getDb();
  const airports = (await readCsv(airportsFile)).map(normalizeAirport).filter(row => row.airportId !== null);
  const airportsById = new Map(airports.map(airport => [airport.airportId, airport]));

  await db.collection('airports').deleteMany({});
  await db.collection('flights').deleteMany({});
  if (airports.length) await db.collection('airports').insertMany(airports);
  const { imported: flightCount, skipped } = await importFlights(db, flightsFile, airportsById);

  await db.collection('airports').createIndex({ airportId: 1 }, { unique: true });
  await db.collection('flights').createIndexes([
    { key: { carrier: 1 } },
    { key: { originAirportId: 1 } },
    { key: { destAirportId: 1 } },
    { key: { dayOfWeek: 1 } },
    { key: { 'origin.state': 1 } },
    { key: { arrDelay: -1 } },
    { key: { originAirportId: 1, destAirportId: 1 } }
  ]);
  console.log(`Imported ${airports.length} airports and ${flightCount} flights. Skipped ${skipped} malformed flight rows.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(closeDb);
