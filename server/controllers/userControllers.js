import { userService } from '../services/userService.js';
import jwt from 'jsonwebtoken';

const register = async (req, res) => {
    const { username, password, email } = req.body;
    try {
        const newUser = await userService.registerUser(username, password, email);
        res.status(201).json(newUser.toClientObject());
    } catch (error) {
        res.status(500).json({error: error.message});
    }
};

const login = async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await userService.validateLogin(username, password);
        
        const token = jwt.sign(
            { userId: user._id, username: user.username },
            process.env.JWT_PRIVATE_KEY,
            { algorithm: 'RS256', expiresIn: '2h' }
        );

        res.status(200).json({
            message: 'Login successful',
            token,
            user: user.toClientObject()
        });
    } catch (error) {
        res.status(401).json({error: error.message});
    }
};

const getUserById = async (req, res) => {
    try {
        const user = await userService.getById(req.params.id);
        if (!user) return res.status(404).json({error: 'Not found'});
        res.json(user.toClientObject());
    } catch (error) {
        res.status(500).json({error: error.message});
    }
};

export const userControllers = { 
    register, 
    login, 
    getUserById 
};