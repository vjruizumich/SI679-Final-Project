import { db } from '../db/db.js';
import { User } from '../models/User.js';
import { ObjectId } from 'mongodb';

const registerUser = async (username, password, email) => {
    const database = await db.getDb();
    const existing = await database.collection(db.USERS).findOne({ username });
    if (existing) throw new Error('Username taken');

    const newUser = { username, password, email };
    const result = await database.collection(db.USERS).insertOne(newUser);
    return new User({ ...newUser, _id: result.insertedId });
};

const validateLogin = async (username, password) => {
    const database = await db.getDb();
    const userDoc = await database.collection(db.USERS).findOne({ username });
    
    if (!userDoc) throw new Error('User not found');
    if (userDoc.password !== password) throw new Error('Incorrect password');
    
    return new User(userDoc);
};

const getById = async (id) => {
    const database = await db.getDb();
    const userDoc = await database.collection(db.USERS).findOne({ _id: new ObjectId(id) });
    return userDoc ? new User(userDoc) : null;
};

export const userService = { registerUser, validateLogin, getById };