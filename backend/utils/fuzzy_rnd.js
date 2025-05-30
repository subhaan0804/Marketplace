require('dotenv').config();
const { MongoClient } = require('mongodb');

async function runFuzzySearch() {
  const client = new MongoClient("mongodb+srv://username:password@cluster0.xuzue.mongodb.net/findit");

  try {
    await client.connect();
    const db = client.db('findit');
    const collection = db.collection('products-test');

    const searchQuery = [
      {
        $search: {
          text: {
            query: "laptob",
            path: "name",
            fuzzy: {
              maxEdits: 2,
              prefixLength: 1
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          name: 1,
          score: { $meta: "searchScore" }
        }
      }
    ];

    const results = await collection.aggregate(searchQuery).toArray();
    console.log("Fuzzy Search Results:");
    console.table(results);

  } catch (error) {
    console.error("Error:", error);
  } finally {
    await client.close();
  }
}

runFuzzySearch();
