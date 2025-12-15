import { reviewService } from '../reviewService.js';
import { db } from '../../db/db.js';
import { socket } from '../../socket/clientUpdate.js';
import sinon from 'sinon';
import { ObjectId } from 'mongodb';

const getDbStub = sinon.stub(db, 'getDb');
const socketEmitStub = sinon.stub(socket, 'emitNewReview');

describe("Review Service", () => {
  
  afterEach(() => {
    sinon.reset();
  });

  afterAll(() => {
    sinon.restore();
  });

  describe("addReview", () => {
    it("should add review and return it with an ID", async () => {
      const mockInsertResult = { insertedId: new ObjectId() };
      const mockCollection = {
        insertOne: sinon.stub().resolves(mockInsertResult)
      };
      const mockDb = {
        collection: sinon.stub().returns(mockCollection)
      };
      
      getDbStub.resolves(mockDb);

      const reviewInput = { userId: new ObjectId().toString(), text: "Test" };
      const result = await reviewService.addReview(reviewInput);

      expect(mockDb.collection.calledWith('reviews')).toBe(true);
      expect(mockCollection.insertOne.calledOnce).toBe(true);
      expect(result._id).toEqual(mockInsertResult.insertedId);
    });
  });
});