/**
 * Admin Training opens and takes the secret where the browser blocks storage, and saves and restores
 * the secret where storage works.
 */

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AdminTraining } from './AdminTraining';

const KEY = 'hyperdraft_admin_secret';

function setStorage(descriptor: PropertyDescriptor) {
  for (const target of [window, globalThis]) {
    Object.defineProperty(target, 'localStorage', { configurable: true, ...descriptor });
  }
}

function blocked(): never {
  throw new DOMException('The operation is insecure.', 'SecurityError');
}

const secretField = () => screen.getByPlaceholderText('HYPERDRAFT_ADMIN_SECRET') as HTMLInputElement;

function expectPageTakesTheSecret() {
  render(<AdminTraining />);
  expect(screen.getByRole('heading', { name: 'Admin · /ultra-loop dispatcher' })).toBeInTheDocument();
  expect(secretField().value).toBe('');
  fireEvent.change(secretField(), { target: { value: 's3cret' } });
  expect(secretField().value).toBe('s3cret');
  expect(screen.getByRole('button', { name: 'Start training run' })).toBeEnabled();
}

describe('AdminTraining storage', () => {
  it('renders and takes the secret when getItem and setItem throw', () => {
    setStorage({ value: { getItem: blocked, setItem: blocked, removeItem: blocked }, writable: true });
    expectPageTakesTheSecret();
  });

  it('renders and takes the secret when reading localStorage itself throws', () => {
    setStorage({ get: blocked });
    expectPageTakesTheSecret();
  });

  it('fills the field with the saved secret and saves a typed one', () => {
    localStorage.setItem(KEY, 'saved');
    render(<AdminTraining />);
    expect(secretField().value).toBe('saved');
    fireEvent.change(secretField(), { target: { value: 'typed' } });
    expect(localStorage.getItem(KEY)).toBe('typed');
  });
});
