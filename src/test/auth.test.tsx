import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import ProtectedRoute from '@/components/ProtectedRoute';
import { api } from '@/lib/api';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import React from 'react';

// Mockear el cliente API
vi.mock('@/lib/api', () => {
  return {
    api: {
      me: vi.fn(),
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    },
    ApiError: class extends Error {
      status: number;
      constructor(message: string, status: number) {
        super(message);
        this.status = status;
      }
    }
  };
});

// Componente helper para consumir useAuth
function AuthConsumer() {
  const { user, loading, login, logout, isAuthenticated } = useAuth();
  if (loading) return <div>Cargando auth...</div>;
  return (
    <div>
      <span data-testid="user">{user ? user.full_name : 'No User'}</span>
      <span data-testid="role">{user ? user.role : 'No Role'}</span>
      <span data-testid="auth">{isAuthenticated ? 'Authenticated' : 'Guest'}</span>
      <button onClick={() => login('test@example.com', 'password')} data-testid="login-btn">Login</button>
      <button onClick={logout} data-testid="logout-btn">Logout</button>
    </div>
  );
}

describe('AuthContext & ProtectedRoute', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('loads user on mount if authenticated', async () => {
    vi.mocked(api.me).mockResolvedValueOnce({
      success: true,
      data: { id: '1', email: 'test@example.com', full_name: 'Dr. House', role: 'doctor' }
    });

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(screen.getByText('Cargando auth...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('Dr. House');
      expect(screen.getByTestId('role')).toHaveTextContent('doctor');
      expect(screen.getByTestId('auth')).toHaveTextContent('Authenticated');
    });
  });

  it('keeps guest state if api.me fails', async () => {
    vi.mocked(api.me).mockRejectedValueOnce(new Error('Unauthorized'));

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('No User');
      expect(screen.getByTestId('auth')).toHaveTextContent('Guest');
    });
  });

  it('redirects to /login if user is not authenticated in ProtectedRoute', async () => {
    vi.mocked(api.me).mockRejectedValueOnce(new Error('Unauthorized'));

    render(
      <MemoryRouter initialEntries={['/app/doctor']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>LoginPage</div>} />
            <Route
              path="/app/doctor"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <div>Doctor Dashboard</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('LoginPage')).toBeInTheDocument();
    });
  });

  it('renders children in ProtectedRoute if user has allowed role', async () => {
    vi.mocked(api.me).mockResolvedValueOnce({
      success: true,
      data: { id: '2', email: 'paciente@example.com', full_name: 'Juan Pérez', role: 'patient' }
    });

    render(
      <MemoryRouter initialEntries={['/app/paciente']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>LoginPage</div>} />
            <Route
              path="/app/paciente"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <div>Patient Dashboard</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Patient Dashboard')).toBeInTheDocument();
    });
  });

  it('redirects to role portal if role is not allowed in ProtectedRoute', async () => {
    vi.mocked(api.me).mockResolvedValueOnce({
      success: true,
      data: { id: '3', email: 'doctor@example.com', full_name: 'Dr. Smith', role: 'doctor' }
    });

    render(
      <MemoryRouter initialEntries={['/app/paciente']}>
        <AuthProvider>
          <Routes>
            <Route path="/app/doctor" element={<div>Doctor Portal</div>} />
            <Route
              path="/app/paciente"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <div>Patient Portal</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Doctor Portal')).toBeInTheDocument();
    });
  });
});
