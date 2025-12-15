import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const BASE_URL = 'https://api.rawg.io/api';
const API_KEY = process.env.RAWG_API_KEY;

export const rawgService = {
  searchGames: async (query) => {
    const res = await axios.get(`${BASE_URL}/games`, {
      params: { key: API_KEY, search: query, page_size: 12 }
    });
    return res.data.results;
  },
  getGameDetails: async (id) => {
    const res = await axios.get(`${BASE_URL}/games/${id}`, {
      params: { key: API_KEY }
    });
    return res.data;
  }
};