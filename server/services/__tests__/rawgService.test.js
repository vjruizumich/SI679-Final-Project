import { rawgService } from '../rawgService.js';
import axios from 'axios';
import sinon from 'sinon';

const axiosGetStub = sinon.stub(axios, 'get');

describe("RAWG Service", () => {
  afterEach(() => sinon.reset());
  afterAll(() => sinon.restore());

  describe("searchGames", () => {
    it("should return a list of games", async () => {
      const mockData = { data: { results: [{ id: 1, name: "Mario" }] } };
      axiosGetStub.resolves(mockData);

      const result = await rawgService.searchGames("Mario");

      expect(axiosGetStub.calledOnce).toBe(true);
      expect(result).toEqual(mockData.data.results);
    });
  });

  describe("getGameDetails", () => {
    it("should return game details", async () => {
      const mockGame = { data: { id: 1, name: "Mario", description: "It's a me" } };
      axiosGetStub.resolves(mockGame);

      const result = await rawgService.getGameDetails(1);

      expect(result).toEqual(mockGame.data);
    });
  });
});