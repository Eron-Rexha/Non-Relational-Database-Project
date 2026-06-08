# Schema Design

## Collections

### airports

Stores one document per airport.

```js
{
  airportId: Number,
  city: String,
  state: String,
  name: String
}
```

### flights

Stores one document per flight. The document keeps the airport IDs as references and embeds a small airport snapshot for fast analytics display.

```js
{
  flightNumber: Number,
  dayOfMonth: Number,
  dayOfWeek: Number,
  carrier: String,
  originAirportId: Number,
  destAirportId: Number,
  depDelay: Number,
  arrDelay: Number,
  origin: { airportId: Number, code: String, name: String, city: String, state: String },
  destination: { airportId: Number, code: String, name: String, city: String, state: String }
}
```

The normalized field names preserve every field from the required CSV files:

- `flights.csv`: `DayofMonth`, `DayOfWeek`, `Carrier`, `OriginAirportID`, `DestAirportID`, `DepDelay`, `ArrDelay`.
- `airports.csv`: `airport_id`, `city`, `state`, `name`.

## Embedding vs. Referencing

The design uses both approaches. Full airport data is stored once in `airports`, while each flight embeds a small origin and destination summary. This makes the main dashboard queries faster because route, airport, and state names can be displayed without `$lookup`. The full airport collection still avoids losing the normalized source of truth and allows future airport profile pages.

## Indexes

- `flights.carrier` for carrier analytics.
- `flights.originAirportId` and `flights.destAirportId` for airport counts.
- `flights.originAirportId + flights.destAirportId` for route analytics.
- `flights.dayOfWeek` for temporal trend analysis.
- `flights.origin.state` for origin-state delay analytics.
- `flights.arrDelay` for delay-ranking queries.
- `airports.airportId` unique index for airport lookup and import integrity.
