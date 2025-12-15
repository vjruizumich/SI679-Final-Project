import express from 'express';
import { userControllers } from '../controllers/userControllers.js';
import { validateJWT } from '../middleware/validateJWT.js';

const userRouter = express.Router();

userRouter.post('/register', userControllers.register);
userRouter.post('/login', userControllers.login);
userRouter.get('/:id', validateJWT, userControllers.getUserById);

export { userRouter };