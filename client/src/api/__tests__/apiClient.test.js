import { handleGet, handlePost } from '../apiClient';

global.fetch = jest.fn();

const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    clear: () => { store = {}; },
    removeItem: (key) => { delete store[key]; }
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('apiClient', () => {
  beforeEach(() => {
    fetch.mockClear();
    localStorage.clear();
  });

  it('handleGet should include Auth header if token exists', async () => {
    localStorage.setItem('token', 'fake-jwt-token');
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    await handleGet('/test');

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/test'),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer fake-jwt-token'
        })
      })
    );
  });

  it('handlePost should throw error on non-200 response', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    await expect(handlePost('/test', {})).rejects.toThrow('API Error');
  });
});