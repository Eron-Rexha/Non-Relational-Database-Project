# Aggregation Queries

## Flights by carrier

1. `$match` keeps records with a carrier and numeric departure/arrival delays.
2. `$group` groups documents by `carrier`, counts flights, and calculates average departure and arrival delay.
3. `$project` renames `_id` to `carrier` and rounds the delay values.
4. `$sort` orders carriers by flight count.
5. `$limit` returns the top carriers.

## Busiest airports

1. `$match` keeps records with valid numeric origin and destination airport IDs.
2. `$project` converts each flight into a two-item airport array containing origin and destination.
3. `$unwind` turns the two airport entries into separate traffic events.
4. `$group` counts total airport events by airport ID.
5. `$project` returns readable airport fields.
6. `$sort` ranks airports by total traffic.
7. `$limit` returns the busiest airports.

## Common routes

1. `$match` keeps records with valid route IDs and numeric arrival delay.
2. `$group` groups by `{ originAirportId, destAirportId }`, counts flights, and calculates average arrival delay.
3. `$project` creates a readable route label and rounds the average delay.
4. `$sort` ranks routes by flight count.
5. `$limit` returns the most common routes.

## Delays by day of week

1. `$match` keeps records where `dayOfWeek` is 1-7 and delays are numeric.
2. `$group` groups by `dayOfWeek`, counts traffic, and calculates average departure and arrival delay.
3. `$project` returns readable fields and rounded averages.
4. `$sort` orders the results from day 1 through day 7.

## Highest delay carriers

1. `$match` keeps records with a carrier and numeric delay values.
2. `$group` groups by carrier, counts flights, and calculates average departure and arrival delay.
3. `$match` removes very small carrier groups so the ranking is not dominated by tiny samples.
4. `$project` returns readable fields and rounded averages.
5. `$sort` ranks carriers by highest average arrival delay.
6. `$limit` returns the top delayed carriers.

## Highest delay routes

1. `$match` keeps records with valid origin/destination IDs and numeric arrival delay.
2. `$group` groups by route pair, counts flights, and calculates average arrival delay.
3. `$match` keeps only routes with enough flights for a meaningful comparison.
4. `$project` creates a readable route label and includes origin/destination state.
5. `$sort` ranks routes by highest average arrival delay.
6. `$limit` returns the highest delay routes.

## Delays by origin state

1. `$match` keeps records with a non-empty embedded origin state and numeric delays.
2. `$group` groups flights by origin state and calculates traffic and average delays.
3. `$project` returns readable state and rounded delay fields.
4. `$sort` ranks states by highest average arrival delay.
5. `$limit` returns the top states.
