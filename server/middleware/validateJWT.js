import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

let jwtPublicKey = process.env.JWT_PUBLIC_KEY;

export const validateJWT = (req, res, next) => {
    jwtPublicKey = process.env.JWT_PUBLIC_KEY;
    
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.sendStatus(401);
    }

    try {
        const payload = jwt.verify(token, jwtPublicKey, { algorithms: ['RS256'] });
        if (payload?.userId) {
            req.userId = payload.userId;
            req.user = { id: payload.userId, username: payload.username };
            next();
        } else {
            res.sendStatus(401);
        }
    } catch (err) {
        console.error("JWT Verification Error:", err.message);
        res.sendStatus(403);
    }
};