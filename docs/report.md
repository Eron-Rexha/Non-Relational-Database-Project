# A MongoDB-Based Aviation Analytics System

## 1. Project Overview

This project implements a MongoDB analytics system for flight and airport data. The system imports `flights.csv` and `airports.csv`, stores the data in document collections, runs aggregation pipelines, and displays results in a small web application.

## 2. Dataset Understanding

The required datasets are `flights.csv` and `airports.csv` from the Kaggle Flights and Airports Data assignment source. The file `raw-flight-data.csv` is kept only as reference material and is not used for required imports or analysis. Each flight record represents one flight and includes `DayofMonth`, `DayOfWeek`, `Carrier`, `OriginAirportID`, `DestAirportID`, `DepDelay`, and `ArrDelay`. Each airport record stores `airport_id`, `city`, `state`, and `name`.

The imported MongoDB database contains 2,702,218 flight documents and 365 airport documents.

Analytical questions:

1. Which carriers operate the most flights, and what are their average delays?
2. Which airports are busiest when both departures and arrivals are counted?
3. Which routes are most common, and how delayed are they on average?
4. Do delay and traffic patterns change by day of week?
5. Which carriers, routes, and origin states have the highest average arrival delays?

## 3. Schema Design

The project uses two collections: `flights` and `airports`. Flight documents store numeric flight fields, the carrier code, airport ID references, and embedded origin/destination airport summaries. Airport documents store the complete airport information once.

This hybrid design supports fast dashboard queries while keeping a normalized airport collection available for future extensions. Embedded airport summaries avoid repeated `$lookup` stages when showing route names, city, and state in analytics results.

## 4. Data Ingestion

The importer in `scripts/importData.js` reads both required CSV files, imports all CSV fields, converts IDs and delay fields to numbers, filters malformed rows with missing airport IDs, embeds airport summaries into flight records, and creates indexes. Airport rows are small enough to load directly, while flight rows are streamed with async iteration and inserted in batches so the import can handle the full Kaggle file without loading the whole dataset into memory. The completed import loaded 365 airports and 2,702,218 flights into MongoDB.

Verification queries were run after import. The API health endpoint reported 2,702,218 flight documents and 365 airport documents, and the terminal aggregation runner returned the expected top carriers, airports, routes, and weekday delay summaries. Atlas deployment was considered optional in the assignment, so this implementation uses a local single-node MongoDB setup.

## 5. Aggregation Queries

Implemented pipelines include flights by carrier, busiest airports, common routes, delays by day of week, highest delay carriers, highest delay routes, and delays by origin state. Each uses core MongoDB aggregation stages such as `$match`, `$group`, `$project`, `$sort`, `$limit`, and for airport traffic, `$unwind`.

Example results from the imported data:

- The busiest carrier is WN with 575,739 flights, followed by DL with 381,657 flights.
- The busiest airport is Hartsfield-Jackson Atlanta International with 297,087 total flight events.
- The busiest route is San Francisco to Los Angeles with 9,643 flights and an average arrival delay of 11.36 minutes.
- Day 4 has the highest average arrival delay at 10.74 minutes, while day 6 has the lowest at 2.14 minutes.
- Additional delay-ranking queries compare carriers, routes, and origin states by average arrival delay while filtering out very small groups.

## 6. Web Application Integration

The backend uses Node.js and Express with the official MongoDB driver. API endpoints under `/api/analytics/:type` run the aggregation pipelines and return JSON. The server caches analytics results briefly so repeated dashboard selections are faster during demonstration. The frontend uses a simple selector, HTML, CSS, and JavaScript to request results and display them in one readable table. The same aggregations can also be executed from the terminal with `npm run analytics`, which makes the analytical results easy to verify during grading.

## 7. Requirement Checklist

- Dataset selected and described: `flights.csv` and `airports.csv`.
- MongoDB schema designed with `flights` and `airports` collections.
- Embedding/reference decision documented: airport summaries embedded in flights and complete airport records kept separately.
- Data imported from the required `flights.csv` and `airports.csv`; `raw-flight-data.csv` is reference-only.
- All CSV fields are preserved with type conversion and malformed-row filtering.
- Indexes created for carrier, route, airport, weekday, origin-state, and delay analytics.
- Aggregation queries implemented for carriers, airports, routes, weekdays, delay rankings, and origin states using multi-stage pipelines.
- Results exposed through both an Express API and browser dashboard.
- Analytical interpretation, limitations, and future improvements included.

## 8. Analytical Interpretation

The analytics show several clear patterns. First, traffic is concentrated around major hub airports. Atlanta, Chicago O'Hare, Los Angeles, Dallas/Fort Worth, and Denver are the five busiest airports in the imported data. This matches the expected role of these airports as large national connection points.

Second, carrier activity is uneven. WN has the largest number of flights by a wide margin, while DL, AA, UA, and US form the next group of high-volume carriers. Delay averages differ by carrier: WN has an average arrival delay of 8.31 minutes, while DL has a lower average arrival delay of 2.8 minutes.

Third, short high-demand routes appear frequently. The two busiest routes are San Francisco to Los Angeles and Los Angeles to San Francisco, both with more than 9,500 flights. However, the reverse direction has a higher average arrival delay, showing that route direction can matter.

Fourth, delay patterns vary by day of week. Day 4 has the highest average departure delay and arrival delay, while day 6 has noticeably lower delay averages. This suggests that operational pressure is not equal across the week.

## 9. Limitations

The analysis depends on the fields available in the dataset. If the data covers only a limited time period, conclusions should not be generalized to a full year. Delay averages can also be affected by outliers, weather, cancellations, and operational factors not included in the files.

## 10. Reflection and Future Work

The project shows how MongoDB can support semi-structured analytical workloads with flexible documents and aggregation pipelines. Future improvements could add Atlas deployment, charts, route filters, pagination for larger results, sharding for very large flight datasets, and richer airport detail pages.
