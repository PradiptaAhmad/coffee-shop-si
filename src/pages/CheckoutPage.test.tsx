import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider } from '../context/CartContext';
import { CheckoutPage } from './CheckoutPage';
import type { CartItem } from '../types/shop';

const STORAGE_KEY = 'sora_cart_v1';

const BEAN_ITEM: CartItem = {
  cartKey: 'bean-gayo|Grind:Whole Bean|Weight:200g',
  productId: 'bean-gayo',
  kind: 'bean',
  name: 'Aceh Gayo Highland',
  image: '/images/bean-gayo.jpg',
  unitPrice: 145000,
  quantity: 1,
  selectedOptions: {
    Weight: '200g',
    Grind: 'Whole Bean',
  },
};

const PASTRY_ITEM: CartItem = {
  cartKey: 'pastry-croissant|WarmUp:Warmed at Bar',
  productId: 'pastry-croissant',
  kind: 'pastry',
  name: 'Cultured Butter Croissant',
  image: '/images/pastry-croissant.jpg',
  unitPrice: 38000,
  quantity: 1,
  selectedOptions: {
    WarmUp: 'Warmed at Bar',
  },
};

function renderCheckoutPage(seedItems: CartItem[] = []) {
  if (seedItems.length > 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedItems));
  }

  return render(
    <MemoryRouter initialEntries={['/checkout']}>
      <CartProvider>
        <CheckoutPage />
      </CartProvider>
    </MemoryRouter>
  );
}

describe('CheckoutPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders empty checkout guard linking back to storefront when bag is empty', () => {
    renderCheckoutPage([]);

    expect(screen.getByText(/Your bag is empty/i)).toBeInTheDocument();
    const backLink = screen.getByRole('link', { name: /Back to Storefront/i });
    expect(backLink).toHaveAttribute('href', '/');
  });

  it('blocks courier delivery when fresh items are in bag and allows one-click switch to pickup', async () => {
    const user = userEvent.setup();
    renderCheckoutPage([BEAN_ITEM, PASTRY_ITEM]);

    await user.click(screen.getByRole('button', { name: /Courier Delivery/i }));

    const alertBanner = screen.getByRole('alert');
    expect(alertBanner).toHaveTextContent(/pickup-only/i);

    const submitButton = screen.getByRole('button', { name: 'Place Order' });
    expect(submitButton).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Switch to Pickup at Bar' }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(submitButton).toBeEnabled();
  });

  it('shows inline validation errors for missing name, invalid phone, and missing delivery address', async () => {
    const user = userEvent.setup();
    renderCheckoutPage([BEAN_ITEM]);

    await user.click(screen.getByRole('button', { name: /Courier Delivery/i }));
    await user.click(screen.getByRole('button', { name: 'Place Order' }));

    expect(screen.getByText(/full name \(at least 2 characters\)/i)).toBeInTheDocument();
    expect(screen.getByText(/valid phone or WhatsApp number/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter your delivery street address/i)).toBeInTheDocument();

    // Invalid short phone
    await user.type(screen.getByLabelText(/Full Name/i), 'Nadia Kusuma');
    await user.type(screen.getByLabelText(/Phone \/ WhatsApp Number/i), '12345');
    await user.click(screen.getByRole('button', { name: 'Place Order' }));

    expect(screen.queryByText(/full name \(at least 2 characters\)/i)).not.toBeInTheDocument();
    expect(screen.getByText(/valid phone or WhatsApp number/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter your delivery street address/i)).toBeInTheDocument();
  });

  it('completes pickup checkout, renders confirmation receipt, and clears cart', async () => {
    const user = userEvent.setup();
    renderCheckoutPage([BEAN_ITEM, PASTRY_ITEM]);

    await user.click(screen.getByRole('button', { name: 'In 30 mins' }));
    await user.type(screen.getByLabelText(/Full Name/i), 'Nadia Kusuma');
    await user.type(screen.getByLabelText(/Phone \/ WhatsApp Number/i), '081234567890');
    await user.type(screen.getByLabelText(/Barista \/ Delivery Notes/i), 'Extra napkins please');

    await user.click(screen.getByRole('button', { name: 'Place Order' }));

    expect(screen.getByText(/Order Confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/Thank you, Nadia Kusuma/i)).toBeInTheDocument();
    expect(screen.getByText(/SORA-\d+/)).toBeInTheDocument();
    expect(screen.getByText('Pickup at Bar')).toBeInTheDocument();
    expect(screen.getByText(/Window: In 30 mins/i)).toBeInTheDocument();
    expect(screen.getByText(/Extra napkins please/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Rp\s*183\.000/).length).toBeGreaterThanOrEqual(1);

    const returnLink = screen.getByRole('link', { name: /Return to Storefront/i });
    expect(returnLink).toHaveAttribute('href', '/');

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    expect(stored).toEqual([]);
  });

  it('completes delivery checkout with shipping fee applied below Rp 300.000 and clears cart', async () => {
    const user = userEvent.setup();
    renderCheckoutPage([BEAN_ITEM]);

    await user.click(screen.getByRole('button', { name: /Courier Delivery/i }));

    // Subtotal 145.000 + shipping 15.000 = 160.000
    expect(screen.getByText(/Rp\s*160\.000/)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Full Name/i), 'Bima Pratama');
    await user.type(screen.getByLabelText(/Phone \/ WhatsApp Number/i), '+62 812 9876 5432');
    await user.type(
      screen.getByLabelText(/Delivery Street Address/i),
      'Jl. Kemang Raya No. 12, Jakarta Selatan'
    );

    await user.click(screen.getByRole('button', { name: 'Place Order' }));

    expect(screen.getByText(/Order Confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/Thank you, Bima Pratama/i)).toBeInTheDocument();
    expect(screen.getByText(/SORA-\d+/)).toBeInTheDocument();
    expect(screen.getByText('Courier Delivery')).toBeInTheDocument();
    expect(screen.getByText('Jl. Kemang Raya No. 12, Jakarta Selatan')).toBeInTheDocument();
    expect(screen.getByText(/Rp\s*160\.000/)).toBeInTheDocument();

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    expect(stored).toEqual([]);
  });
});
