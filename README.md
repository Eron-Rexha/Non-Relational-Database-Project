# MongoDB-Based Aviation Analytics System

Exam project for Non-Relational Databases. It imports flights and airports data into MongoDB, runs aggregation pipelines, and exposes the results through a small Express web app.

## Quick start

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and edit `MONGODB_URI` if needed.
3. Seed sample data: `npm run seed`
4. Run the aggregation queries in the terminal: `npm run analytics`
5. Start app: `npm start`
6. Open `http://localhost:3000`

## Full Kaggle dataset import

Download `flights.csv` and `airports.csv` from the assignment Kaggle dataset and place them in `data/raw/`.

Run:

```bash
npm run import
```

The importer converts numeric fields, embeds basic origin/destination airport summaries in each flight document, stores full airport records in `airports`, streams large flight files in batches, and creates indexes for the analytics queries.

## Requirement coverage

- MongoDB database with two collections: `flights` and `airports`.
- Schema design explains embedding and referencing decisions in `docs/schema.md`.
- CSV data import from the Kaggle assignment files is implemented in `scripts/importData.js`.
- Large flight files are streamed and inserted in batches instead of being loaded fully into memory.
- Aggregation pipelines are implemented in `src/analytics.js` and explained in `docs/queries.md`.
- The analytics include carrier traffic, airport traffic, common routes, weekday delays, highest delay carriers, highest delay routes, and origin-state delays.
- A command-line analytics runner is available with `npm run analytics`.
- A simple cached web dashboard is available with `npm start`.
- Written analysis, interpretation, limitations, and future work are in `docs/report.md`.

## Project structure

- `src/server.js` - Express backend and API endpoints
- `src/db.js` - MongoDB connection helper
- `src/analytics.js` - aggregation pipelines
- `public/` - browser interface
- `scripts/importData.js` - CSV ingestion for Kaggle files
- `scripts/seedSampleData.js` - small local demo dataset
- `scripts/runAnalytics.js` - terminal runner for all aggregation queries
- `docs/report.md` - written report draft following the required phases
- `docs/schema.md` - schema design and embedding/reference justification
- `docs/queries.md` - aggregation explanations
