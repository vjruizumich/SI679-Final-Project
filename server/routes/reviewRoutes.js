import express from 'express';
import { reviewControllers } from '../controllers/reviewControllers.js';
import { validateJWT } from '../middleware/validateJWT.js';

const router = express.Router();

router.get('/recent', reviewControllers.getRecent);
router.get('/user/:userId', reviewControllers.getByUser);
router.get('/sort', reviewControllers.getSorted);

router.post('/', validateJWT, reviewControllers.addReview);
router.post('/:id/like', validateJWT, reviewControllers.toggleLike);
router.post('/:id/comments', validateJWT, reviewControllers.addComment);

router.patch('/:id', validateJWT, reviewControllers.updateReview);

router.delete('/:id', validateJWT, reviewControllers.deleteReview);

router.get('/:gameId', reviewControllers.getByGame);

export { router as reviewRouter };