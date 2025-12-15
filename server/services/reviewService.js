import { db } from '../db/db.js';
import { socket } from '../socket/clientUpdate.js';
import { ObjectId } from 'mongodb';

const watchReviews = async () => {
  const callback = (change) => {
    if (change.operationType === 'insert') {
      const newReview = change.fullDocument;
      console.log('New review detected, emitting to socket:', newReview);
      socket.emitNewReview(newReview);
    }
  };
  
  await db.watchCollection(db.REVIEWS, callback);
};

const addReview = async (reviewData) => {
  const database = await db.getDb();
  const review = {
    ...reviewData,
    userId: new ObjectId(reviewData.userId),
    username: reviewData.username,
    releaseYear: reviewData.releaseYear || null,
    genres: reviewData.genres || [],
    likes: [],
    comments: [],
    timestamp: new Date()
  };
  
  const result = await database.collection(db.REVIEWS).insertOne(review);
  return { ...review, _id: result.insertedId };
};

const getReviewsSorted = async (sortBy) => {
  const database = await db.getDb();
  const collection = database.collection(db.REVIEWS);
  
  let sortQuery = { timestamp: -1 };
  
  if (sortBy === 'year') {
    sortQuery = { releaseYear: -1 };
  } else if (sortBy === 'rating') {
    sortQuery = { rating: -1 };
  }
  
  return await collection.find({}).sort(sortQuery).limit(20).toArray();
};

const getReviewsByGame = async (gameId) => {
  const database = await db.getDb();
  return await database.collection(db.REVIEWS)
    .find({ gameId: parseInt(gameId) })
    .sort({ timestamp: -1 })
    .toArray();
};

const getRecentReviews = async () => {
  const database = await db.getDb();
  return await database.collection(db.REVIEWS)
    .find({})
    .sort({ timestamp: -1 })
    .limit(5)
    .toArray();
};

const getReviewsByUser = async (userId) => {
  const database = await db.getDb();
  return await database.collection(db.REVIEWS)
    .find({ userId: new ObjectId(userId) })
    .sort({ timestamp: -1 })
    .toArray();
};

const updateReview = async (reviewId, userId, updateData) => {
  const database = await db.getDb();
  const fieldsToUpdate = {
    rating: updateData.rating,
    text: updateData.text,
    updatedAt: new Date()
  };

  const result = await database.collection(db.REVIEWS).findOneAndUpdate(
    { _id: new ObjectId(reviewId), userId: new ObjectId(userId) },
    { $set: fieldsToUpdate },
    { returnDocument: 'after' }
  );
  
  if (result) socket.emitUpdateReview(result);
  return result;
};

const toggleLike = async (reviewId, userId) => {
  const database = await db.getDb();
  const review = await database.collection(db.REVIEWS).findOne({ _id: new ObjectId(reviewId) });
  if (!review) throw new Error('Review not found');

  const uid = new ObjectId(userId);
  const isLiked = review.likes && review.likes.some(id => id.toString() === userId);

  let updateOp;
  if (isLiked) {
    updateOp = { $pull: { likes: uid } }; 
  } else {
    updateOp = { $addToSet: { likes: uid } }; 
  }

  const result = await database.collection(db.REVIEWS).findOneAndUpdate(
    { _id: new ObjectId(reviewId) },
    updateOp,
    { returnDocument: 'after' }
  );

  if (result) socket.emitUpdateReview(result);
  return result;
};

const addComment = async (reviewId, userId, username, text) => {
  const database = await db.getDb();
  const comment = {
    _id: new ObjectId(),
    userId: new ObjectId(userId),
    username,
    text,
    timestamp: new Date()
  };

  const result = await database.collection(db.REVIEWS).findOneAndUpdate(
    { _id: new ObjectId(reviewId) },
    { $push: { comments: comment } },
    { returnDocument: 'after' }
  );
  
  if (result) socket.emitUpdateReview(result);
  return result;
};

  const deleteReview = async (reviewId, userId) => {
  const database = await db.getDb();
  const result = await database.collection(db.REVIEWS).deleteOne({
    _id: new ObjectId(reviewId),
    userId: new ObjectId(userId)
  });

  if (result.deletedCount > 0) {
    socket.emitDeleteReview(reviewId);
  }
  
  return result;
};

export const reviewService = {
  watchReviews,
  addReview,
  getReviewsSorted,
  getReviewsByGame,
  getRecentReviews,
  getReviewsByUser,
  updateReview,
  toggleLike,
  addComment,
  deleteReview
};