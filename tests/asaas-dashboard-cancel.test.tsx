// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }));
vi.mock('../src/api/client', () => ({ api: apiMock, money: (value: number) => String(value) }));
vi.mock('../src/components/PublicHeader', () => ({ PublicHeader: () => <header>Club</header> }));
import { CustomerDashboard } from '../src/pages/CustomerDashboard';
afterEach(() => { cleanup(); apiMock.mockReset(); });

test('an active Asaas Basic subscription shows Cancelar mensalidade', async () => {
  apiMock.mockImplementation(async (path: string) => {
    if (path === '/me/dashboard') return {
      subscription: {
        id: 'asaas-sub',
        status: 'ACTIVE',
        provider: 'asaas',
        gatewaySubscriptionId: 'sub_asaas_basic',
        currentPeriodEnd: new Date(Date.now() + 86400000 * 20).toISOString(),
        plan: { code: 'LAUNCH', name: 'Basic', monthlyPriceCents: 14997 },
      },
      paymentMethod: { type: 'CREDIT_CARD', provider: 'asaas', cardBrand: 'Cartão' },
      invoices: [],
      access: { active: true, validUntil: new Date(Date.now() + 86400000 * 20).toISOString() },
    };
    throw new Error(`unexpected ${path}`);
  });
  render(<MemoryRouter><CustomerDashboard /></MemoryRouter>);
  expect(await screen.findByRole('button', { name: 'Cancelar mensalidade' })).toBeTruthy();
});

test('a one-time PIX month still hides cancel', async () => {
  apiMock.mockImplementation(async (path: string) => {
    if (path === '/me/dashboard') return {
      subscription: {
        id: 'pix-sub',
        status: 'ACTIVE',
        provider: 'asaas',
        gatewaySubscriptionId: null,
        currentPeriodEnd: new Date(Date.now() + 86400000 * 10).toISOString(),
        plan: { code: 'LAUNCH', name: 'Basic', monthlyPriceCents: 19999 },
      },
      paymentMethod: { type: 'PIX_RECURRING', provider: 'asaas' },
      invoices: [],
      access: { active: true, validUntil: new Date(Date.now() + 86400000 * 10).toISOString() },
    };
    throw new Error(`unexpected ${path}`);
  });
  render(<MemoryRouter><CustomerDashboard /></MemoryRouter>);
  expect(await screen.findByRole('button', { name: 'Renovar com PIX' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Cancelar mensalidade' })).toBeNull();
});
