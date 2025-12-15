import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const dbUrl = process.env.MONGO_URI;
const dbName = process.env.MONGO_DBNAME;

let mongoClient = null;
let theDb = null;

const USERS = 'users';
const REVIEWS = 'reviews';
const LISTS = 'lists';

const init = async () => {
    if (mongoClient) return;
    try {
        mongoClient = await MongoClient.connect(dbUrl);
        theDb = mongoClient.db(dbName);
        console.log('Connected to MongoDB');
    } catch (err) {
        console.error('Failed to connect to Mongo', err);
        throw err;
    }
};

const getDb = async () => {
    if (!theDb) await init();
    return theDb;
};

const watchCollection = async (collectionName, callback) => {
    if (!theDb) await init();
    const collection = theDb.collection(collectionName);
    const changeStream = collection.watch();
    
    changeStream.on('change', (change) => {
        callback(change);
    });
    console.log(`Watching collection: ${collectionName}`);
    return changeStream;
};

export const db = {
    getDb,
    watchCollection,
    USERS,
    REVIEWS,
    LISTS
};