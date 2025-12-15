import { reviewControllers } from '../reviewControllers.js';
import { reviewService } from '../../services/reviewService.js';
import sinon from 'sinon';

const getRecentStub = sinon.stub(reviewService, 'getRecentReviews');
const addReviewStub = sinon.stub(reviewService, 'addReview');
const resJsonStub = sinon.stub();
const resStatusStub = sinon.stub();

describe("Review Controllers", () => {
  afterEach(() => sinon.reset());
  afterAll(() => sinon.restore());

  describe("getRecent", () => {
    it("should return 200 and a list of reviews", async () => {
      const mockReviews = [{ title: "Mario" }];
      getRecentStub.resolves(mockReviews);

      const req = {};
      const res = { 
        json: resJsonStub, 
        status: resStatusStub 
      };
      resStatusStub.returns(res);

      await reviewControllers.getRecent(req, res);

      expect(resJsonStub.calledWith(mockReviews)).toBe(true);
    });

    it("should return 500 if service fails", async () => {
      getRecentStub.rejects(new Error("DB Error"));

      const req = {};
      const res = { 
        json: resJsonStub, 
        status: resStatusStub 
      };
      resStatusStub.returns(res);

      await reviewControllers.getRecent(req, res);

      expect(resStatusStub.calledWith(500)).toBe(true);
      expect(resJsonStub.calledWith({ error: 'Failed to fetch recent reviews' })).toBe(true);
    });
  });

  describe("addReview", () => {
    it("should attach user info from request and return 201", async () => {
      const mockResult = { _id: '999', text: 'Great!' };
      addReviewStub.resolves(mockResult);

      const req = { 
        body: { text: 'Great!', rating: 5 },
        user: { id: '555', username: 'tester' } 
      };
      
      const res = { 
        json: resJsonStub, 
        status: resStatusStub 
      };
      resStatusStub.returns(res);

      await reviewControllers.addReview(req, res);
      const serviceCallArgs = addReviewStub.firstCall.args[0];
      
      expect(serviceCallArgs.userId).toBe('555');
      expect(serviceCallArgs.username).toBe('tester');
      expect(serviceCallArgs.text).toBe('Great!');
      expect(resStatusStub.calledWith(201)).toBe(true);
    });
  });
});