import { MongoClient } from "mongodb";
import "dotenv/config";

const client = new MongoClient(process.env.MONGODB_URI);

try {
    await client.connect();
    console.log("✅ Connected successfully");

    const admin = client.db().admin();
    const result = await admin.ping();
    console.log(result);

    await client.close();
}
catch(err){
    console.error(err);
}