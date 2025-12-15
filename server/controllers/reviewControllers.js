import { reviewService } from '../services/reviewService.js';

const getRecent = async (req, res) => {
  try {
    const reviews = await reviewService.getRecentReviews();
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recent reviews' });
  }
};

const getByUser = async (req, res) => {
  try {
    const reviews = await reviewService.getReviewsByUser(req.params.userId);
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user reviews' });
  }
};

const getSorted = async (req, res) => {
  try {
    const { by } = req.query;
    const reviews = await reviewService.getReviewsSorted(by);
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sorted reviews' });
  }
};

const addReview = async (req, res) => {
  try {
    const reviewData = {
      ...req.body,
      userId: req.user.id,
      username: req.user.username 
    };
    const review = await reviewService.addReview(reviewData);
    res.status(201).json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to post review' });
  }
};

const toggleLike = async (req, res) => {
  try {
    const updatedReview = await reviewService.toggleLike(req.params.id, req.user.id);
    res.json(updatedReview);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Comment text required' });
    
    const updatedReview = await reviewService.addComment(req.params.id, req.user.id, req.user.username, text);
    res.json(updatedReview);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateReview = async (req, res) => {
  try {
    const result = await reviewService.updateReview(req.params.id, req.user.id, req.body);
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Review not found or unauthorized' });
    }
    res.json({ message: 'Review updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update review' });
  }
};

const deleteReview = async (req, res) => {
  try {
    const result = await reviewService.deleteReview(req.params.id, req.user.id);
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Review not found or unauthorized' });
    }
    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete review' });
  }
};

const getByGame = async (req, res) => {
  try {
    const reviews = await reviewService.getReviewsByGame(req.params.gameId);
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get reviews' });
  }
};

export const reviewControllers = {
  getRecent,
  getByUser,
  getSorted,
  addReview,
  toggleLike,
  addComment,
  updateReview,
  deleteReview,
  getByGame
};