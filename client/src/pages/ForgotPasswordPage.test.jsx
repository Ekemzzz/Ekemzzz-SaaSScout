import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ForgotPasswordPage from './ForgotPasswordPage';
import { requestPasswordReset } from '../lib/queries';

vi.mock('../lib/queries', () => ({
  requestPasswordReset: vi.fn().mockResolvedValue({ data: { success: true } }),
}));

describe('ForgotPasswordPage', () => {
  it('sends the trimmed email and shows the inbox confirmation', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/email/i), '  someone@example.com  ');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));

    expect(requestPasswordReset).toHaveBeenCalledWith('someone@example.com');
    expect(await screen.findByText(/check your inbox/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to log in/i })).toHaveAttribute('href', '/login');
  });
});