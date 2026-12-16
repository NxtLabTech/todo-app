import { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import PasswordInput from './PasswordInput';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';

afterEach(() => {
  cleanup();
});

describe('PasswordInput', () => {
  it('toggles password visibility between hidden and plain text on click', () => {
    function Wrapper() {
      const [val, setVal] = useState('Secret123!');
      return (
        <PasswordInput
          id="pw"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="Enter password"
        />
      );
    }

    render(<Wrapper />);

    const input = screen.getByPlaceholderText('Enter password');
    const toggle = screen.getByRole('button', { name: 'Show password' });

    expect(input.type).toBe('password');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(toggle);
    expect(input.type).toBe('text');
    expect(toggle.getAttribute('aria-label')).toBe('Hide password');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(toggle);
    expect(input.type).toBe('password');
    expect(toggle.getAttribute('aria-label')).toBe('Show password');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
  });

  it('disables the toggle and applies error styling when disabled or hasError is set', () => {
    render(
      <PasswordInput
        id="pw-err"
        value="abc"
        onChange={() => {}}
        placeholder="Enter password"
        disabled
        hasError
      />
    );

    const input = screen.getByPlaceholderText('Enter password');
    const toggle = screen.getByRole('button', { name: 'Show password' });

    expect(input.className).toContain('field-input--err');
    expect(toggle.disabled).toBe(true);

    fireEvent.click(toggle);
    expect(input.type).toBe('password');
  });
});

describe('LoginPage password visibility toggle', () => {
  it('toggles password visibility and shows validation errors on invalid submit', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText('Password');
    const toggle = screen.getByRole('button', { name: 'Show password' });

    expect(passwordInput.type).toBe('password');
    fireEvent.click(toggle);
    expect(passwordInput.type).toBe('text');

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'not-an-email' },
    });
    fireEvent.change(passwordInput, { target: { value: 'short' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.getByText(/Enter a valid email/)).toBeTruthy();
    expect(screen.getByText(/Password must be at least 8 characters/)).toBeTruthy();
    expect(passwordInput.type).toBe('text');
  });
});

describe('RegisterPage password visibility toggles', () => {
  it('toggles password and confirm password independently and validates mismatch', () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText('Password');
    const confirmInput = screen.getByLabelText('Confirm password');
    const passwordToggle = screen.getByRole('button', { name: 'Show password' });
    const confirmToggle = screen.getByRole('button', { name: 'Show confirm password' });

    expect(passwordInput.type).toBe('password');
    expect(confirmInput.type).toBe('password');

    fireEvent.click(passwordToggle);
    expect(passwordInput.type).toBe('text');
    expect(confirmInput.type).toBe('password');

    fireEvent.click(confirmToggle);
    expect(confirmInput.type).toBe('text');

    fireEvent.change(passwordInput, { target: { value: 'StrongPass1!' } });
    fireEvent.change(confirmInput, { target: { value: 'Different1!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByText(/Passwords do not match/)).toBeTruthy();
  });
});
