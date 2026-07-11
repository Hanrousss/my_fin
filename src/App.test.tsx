import { render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';
import { createDefaultData } from './lib/model';

vi.mock('./lib/storage', () => ({
  loadData: vi.fn(async () => createDefaultData()),
  saveData: vi.fn(async () => undefined),
  clearData: vi.fn(async () => undefined),
}));

describe('App shell', () => {
  it('opens the privacy-safe onboarding on first launch', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Мои деньги' })).toBeInTheDocument());
    expect(screen.getByText(/Все данные хранятся только на этом устройстве/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Начать' })).toBeInTheDocument();
  });
});
