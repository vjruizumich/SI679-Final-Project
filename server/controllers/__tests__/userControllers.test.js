import { userControllers } from '../userControllers.js';
import { userService } from '../../services/userService.js';
import jwt from 'jsonwebtoken';
import sinon from 'sinon';

const registerStub = sinon.stub(userService, 'registerUser');
const loginStub = sinon.stub(userService, 'validateLogin');
const jwtSignStub = sinon.stub(jwt, 'sign');
const resJsonStub = sinon.stub();
const resStatusStub = sinon.stub();

describe("User Controllers", () => {
  afterEach(() => sinon.reset());
  afterAll(() => sinon.restore());

  describe("register", () => {
    it("should return 201 and the user object on success", async () => {
      const mockUser = {
        toClientObject: () => ({ id: '123', username: 'test' })
      };
      registerStub.resolves(mockUser);

      const req = { body: { username: 'test', password: '123', email: 'test@test.com' } };
      const res = { status: resStatusStub, json: resJsonStub };
      resStatusStub.returns(res);

      await userControllers.register(req, res);

      expect(resStatusStub.calledWith(201)).toBe(true);
      expect(resJsonStub.calledWith({ id: '123', username: 'test' })).toBe(true);
    });

    it("should return 500 on failure", async () => {
      registerStub.rejects(new Error("Username taken"));
      const req = { body: {} };
      const res = { status: resStatusStub, json: resJsonStub };
      resStatusStub.returns(res);

      await userControllers.register(req, res);

      expect(resStatusStub.calledWith(500)).toBe(true);
    });
  });

  describe("login", () => {
    it("should return 200, a token, and user data", async () => {
      const mockUser = {
        _id: '123',
        username: 'test',
        toClientObject: () => ({ id: '123', username: 'test' })
      };
      loginStub.resolves(mockUser);
      jwtSignStub.returns("fake-jwt-token");

      const req = { body: { username: 'test', password: 'password' } };
      const res = { status: resStatusStub, json: resJsonStub };
      resStatusStub.returns(res);

      await userControllers.login(req, res);

      expect(resStatusStub.calledWith(200)).toBe(true);
      
      const responseBody = resJsonStub.firstCall.args[0];
      
      expect(responseBody).toHaveProperty('token', 'fake-jwt-token');
      expect(responseBody).toHaveProperty('message', 'Login successful');
      expect(responseBody.user).toHaveProperty('username', 'test');
    });
  });
});