import express from 'express';
import { rawgService } from '../services/rawgService.js';
const router = express.Router();

router.get('/search', async (req, res) => {
    try {
        const games = await rawgService.searchGames(req.query.query);
        res.json(games);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
    try {
        const game = await rawgService.getGameDetails(req.params.id);
        res.json(game);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

export { router as gameRouter };