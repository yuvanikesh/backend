// mongoTest.js

const { MongoClient } = require("mongodb");
require("dotenv").config(); // Loads .env

const uri = process.env.MONGODB_URI;

async function run() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("✅ Connected to MongoDB Atlas!");

    const db = client.db("civic_database");
    const collection = db.collection("test_collection");

    const result = await collection.insertOne({
      message: "This is a test document from Cursor",
      timestamp: new Date(),
    });

    console.log("📁 Inserted document with _id:", result.insertedId);
  } catch (err) {
    console.error("❌ MongoDB Error:", err.message);
  } finally {
    await client.close();
  }
}

run();
