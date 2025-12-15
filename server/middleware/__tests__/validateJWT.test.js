import { validateJWT } from '../validateJWT.js';
import jwt from 'jsonwebtoken';
import sinon from 'sinon';

const jwtVerifyStub = sinon.stub(jwt, 'verify');

describe("Middleware: validateJWT", () => {
  afterEach(() => sinon.reset());
  afterAll(() => sinon.restore());

  it("should return 401 if no token provided", () => {
    const req = { headers: {} };
    const res = { sendStatus: sinon.stub() };
    const next = sinon.stub();

    validateJWT(req, res, next);

    expect(res.sendStatus.calledWith(401)).toBe(true);
    expect(next.called).toBe(false);
  });

  it("should call next() and attach user if token is valid", () => {
    jwtVerifyStub.returns({ userId: '123', username: 'test' });

    const req = { headers: { 'authorization': 'Bearer valid-token' } };
    const res = {};
    const next = sinon.stub();

    validateJWT(req, res, next);

    expect(req.userId).toBe('123');
    expect(next.called).toBe(true);
  });
});