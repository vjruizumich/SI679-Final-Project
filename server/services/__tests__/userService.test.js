import { userService } from '../userService.js';
import { db } from '../../db/db.js';
import sinon from 'sinon';
import { ObjectId } from 'mongodb';

const getDbStub = sinon.stub(db, 'getDb');

describe("User Service", () => {
  afterEach(() => sinon.reset());
  afterAll(() => sinon.restore());

  describe("registerUser", () => {
    it("should create a new user if username is unique", async () => {
      const mockCollection = {
        findOne: sinon.stub().resolves(null),
        insertOne: sinon.stub().resolves({ insertedId: new ObjectId() })
      };
      const mockDb = { collection: sinon.stub().returns(mockCollection) };
      getDbStub.resolves(mockDb);

      const result = await userService.registerUser("test", "pass", "email");

      expect(mockCollection.findOne.calledWith({ username: "test" })).toBe(true);
      expect(mockCollection.insertOne.calledOnce).toBe(true);
      expect(result.username).toBe("test");
    });

    it("should throw error if username exists", async () => {
      const mockCollection = {
        findOne: sinon.stub().resolves({ _id: 1, username: "test" })
      };
      const mockDb = { collection: sinon.stub().returns(mockCollection) };
      getDbStub.resolves(mockDb);

      await expect(userService.registerUser("test", "pass", "email"))
        .rejects.toThrow("Username taken");
    });
  });
});