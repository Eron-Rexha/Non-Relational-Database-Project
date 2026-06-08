const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const dbName = process.env.MONGODB_DB || 'aviation_analytics';
let client;

async function getDb() {
  if (!client) {
    client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
  }
  return client.db(dbName);
}

async function closeDb() {
  if (client) {
    await client.close();
    client = undefined;
  }
}

module.exports = { getDb, closeDb };
