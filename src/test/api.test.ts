import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { api, ApiError } from '@/lib/api';

describe('ApiClient', () => {
  let fetchSpy: any;

  beforeEach(() => {
    fetchSpy = vi.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    api.setToken(null);
  });

  it('sets and gets JWT token', () => {
    api.setToken('test-token');
    expect(api.getToken()).toBe('test-token');
  });

  it('performs successful GET request and returns data', async () => {
    const mockData = { success: true, data: [{ id: '1', name: 'Cardiología' }] };
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    const res = await api.getSpecialties();
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/public/specialties'),
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
      })
    );
    expect(res).toEqual(mockData);
  });

  it('throws ApiError on failed response', async () => {
    const mockError = { success: false, error: 'Credenciales inválidas' };
    fetchSpy.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => mockError,
    });

    await expect(api.login('juan@example.com', 'password123')).rejects.toThrow(ApiError);
  });

  it('sends Authorization header when token is set', async () => {
    api.setToken('custom-jwt-token');
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: { id: 'user-1' } }),
    });

    await api.me();
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/auth/me'),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer custom-jwt-token',
        }),
      })
    );
  });

  it('sends multipart FormData correctly on uploadFile', async () => {
    const file = new File(['dummy content'], 'document.pdf', { type: 'application/pdf' });
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: { id: 'file-123', name: 'document.pdf' } }),
    });

    const res = await api.uploadFile(file, 'medical_document', 'private');
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/files/upload'),
      expect.objectContaining({
        method: 'POST',
        body: expect.any(FormData),
      })
    );
    expect(res.success).toBe(true);
  });
});
