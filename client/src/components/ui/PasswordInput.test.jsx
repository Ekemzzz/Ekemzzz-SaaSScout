import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PasswordInput from './PasswordInput';

describe('PasswordInput', () => {
  it('masks the value by default and toggles visibility with the eye button', async () => {
    const user = userEvent.setup();
    render(<PasswordInput value="secret123" onChange={() => {}} />);

    const input = screen.getByDisplayValue('secret123');
    expect(input).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('forwards input props like maxLength and autoComplete', () => {
    const { container } = render(<PasswordInput value="" onChange={() => {}} maxLength={72} autoComplete="new-password" />);
    const input = container.querySelector('input');
    expect(input).toHaveAttribute('maxlength', '72');
    expect(input).toHaveAttribute('autocomplete', 'new-password');
  });
});