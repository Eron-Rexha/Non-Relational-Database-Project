async function flightsByCarrier(db, limit = 10) {
  return db.collection('flights').aggregate([
    { $match: { carrier: { $ne: null }, depDelay: { $type: 'number' }, arrDelay: { $type: 'number' } } },
    { $group: { _id: '$carrier', flights: { $sum: 1 }, avgDepartureDelay: { $avg: '$depDelay' }, avgArrivalDelay: { $avg: '$arrDelay' } } },
    { $project: { _id: 0, carrier: '$_id', flights: 1, avgDepartureDelay: { $round: ['$avgDepartureDelay', 2] }, avgArrivalDelay: { $round: ['$avgArrivalDelay', 2] } } },
    { $sort: { flights: -1 } },
    { $limit: limit }
  ]).toArray();
}

async function busiestAirports(db, limit = 10) {
  return db.collection('flights').aggregate([
    { $match: { originAirportId: { $type: 'number' }, destAirportId: { $type: 'number' } } },
    { $project: { airports: [ { id: '$originAirportId', name: '$origin.name', city: '$origin.city', state: '$origin.state' }, { id: '$destAirportId', name: '$destination.name', city: '$destination.city', state: '$destination.state' } ] } },
    { $unwind: '$airports' },
    { $group: { _id: '$airports.id', airport: { $first: '$airports' }, totalFlights: { $sum: 1 } } },
    { $project: { _id: 0, airportId: '$_id', name: '$airport.name', city: '$airport.city', state: '$airport.state', totalFlights: 1 } },
    { $sort: { totalFlights: -1, airportId: 1 } },
    { $limit: limit }
  ]).toArray();
}

async function commonRoutes(db, limit = 10) {
  return db.collection('flights').aggregate([
    { $match: { originAirportId: { $type: 'number' }, destAirportId: { $type: 'number' }, arrDelay: { $type: 'number' } } },
    { $group: { _id: { origin: '$originAirportId', dest: '$destAirportId' }, origin: { $first: '$origin' }, destination: { $first: '$destination' }, flights: { $sum: 1 }, avgArrivalDelay: { $avg: '$arrDelay' } } },
    { $project: { _id: 0, route: { $concat: ['$origin.city', ' (', { $toString: '$_id.origin' }, ') -> ', '$destination.city', ' (', { $toString: '$_id.dest' }, ')'] }, originCity: '$origin.city', destinationCity: '$destination.city', flights: 1, avgArrivalDelay: { $round: ['$avgArrivalDelay', 2] } } },
    { $sort: { flights: -1 } },
    { $limit: limit }
  ]).toArray();
}

async function delaysByDayOfWeek(db) {
  return db.collection('flights').aggregate([
    { $match: { dayOfWeek: { $gte: 1, $lte: 7 }, depDelay: { $type: 'number' }, arrDelay: { $type: 'number' } } },
    { $group: { _id: '$dayOfWeek', flights: { $sum: 1 }, avgDepartureDelay: { $avg: '$depDelay' }, avgArrivalDelay: { $avg: '$arrDelay' } } },
    { $project: { _id: 0, dayOfWeek: '$_id', flights: 1, avgDepartureDelay: { $round: ['$avgDepartureDelay', 2] }, avgArrivalDelay: { $round: ['$avgArrivalDelay', 2] } } },
    { $sort: { dayOfWeek: 1 } }
  ]).toArray();
}

async function delayRankingByCarrier(db, limit = 10, minFlights = 1000) {
  return db.collection('flights').aggregate([
    { $match: { carrier: { $ne: null }, depDelay: { $type: 'number' }, arrDelay: { $type: 'number' } } },
    { $group: { _id: '$carrier', flights: { $sum: 1 }, avgDepartureDelay: { $avg: '$depDelay' }, avgArrivalDelay: { $avg: '$arrDelay' } } },
    { $match: { flights: { $gte: minFlights } } },
    { $project: { _id: 0, carrier: '$_id', flights: 1, avgDepartureDelay: { $round: ['$avgDepartureDelay', 2] }, avgArrivalDelay: { $round: ['$avgArrivalDelay', 2] } } },
    { $sort: { avgArrivalDelay: -1, flights: -1 } },
    { $limit: limit }
  ]).toArray();
}

async function delaysByOriginState(db, limit = 10) {
  return db.collection('flights').aggregate([
    { $match: { 'origin.state': { $ne: '' }, depDelay: { $type: 'number' }, arrDelay: { $type: 'number' } } },
    { $group: { _id: '$origin.state', flights: { $sum: 1 }, avgDepartureDelay: { $avg: '$depDelay' }, avgArrivalDelay: { $avg: '$arrDelay' } } },
    { $project: { _id: 0, originState: '$_id', flights: 1, avgDepartureDelay: { $round: ['$avgDepartureDelay', 2] }, avgArrivalDelay: { $round: ['$avgArrivalDelay', 2] } } },
    { $sort: { avgArrivalDelay: -1, flights: -1 } },
    { $limit: limit }
  ]).toArray();
}

async function delayedRoutes(db, limit = 10, minFlights = 1000) {
  return db.collection('flights').aggregate([
    { $match: { originAirportId: { $type: 'number' }, destAirportId: { $type: 'number' }, arrDelay: { $type: 'number' } } },
    { $group: { _id: { origin: '$originAirportId', dest: '$destAirportId' }, origin: { $first: '$origin' }, destination: { $first: '$destination' }, flights: { $sum: 1 }, avgArrivalDelay: { $avg: '$arrDelay' } } },
    { $match: { flights: { $gte: minFlights } } },
    { $project: { _id: 0, route: { $concat: ['$origin.city', ' (', { $toString: '$_id.origin' }, ') -> ', '$destination.city', ' (', { $toString: '$_id.dest' }, ')'] }, originState: '$origin.state', destinationState: '$destination.state', flights: 1, avgArrivalDelay: { $round: ['$avgArrivalDelay', 2] } } },
    { $sort: { avgArrivalDelay: -1, flights: -1 } },
    { $limit: limit }
  ]).toArray();
}

module.exports = {
  flightsByCarrier,
  busiestAirports,
  commonRoutes,
  delaysByDayOfWeek,
  delayRankingByCarrier,
  delaysByOriginState,
  delayedRoutes
};
