import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ThemeToggle from './ThemeToggle';
import { setTheme } from '../../lib/theme';

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    setTheme('light');
  });

  it('flips the root data-theme attribute and persists the choice', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    expect(document.documentElement.dataset.theme).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('saasdir.theme')).toBe('dark');
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('saasdir.theme')).toBe('light');
  });

  it('keeps every mounted toggle in sync through the shared store', async () => {
    const user = userEvent.setup();
    // The navbar renders one control per breakpoint; both must agree.
    render(
      <>
        <ThemeToggle />
        <ThemeToggle />
      </>
    );

    const buttons = screen.getAllByRole('button', { name: 'Switch to dark theme' });
    expect(buttons).toHaveLength(2);

    await user.click(buttons[0]);
    expect(screen.getAllByRole('button', { name: 'Switch to light theme' })).toHaveLength(2);
  });
});
