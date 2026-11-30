import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider, useCart } from '../context/CartContext';
import { CartDrawer } from './CartDrawer';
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

const DRINK_ITEM: CartItem = {
  cartKey: 'drink-latte|Milk:Oat Milk|Size:Regular',
  productId: 'drink-latte',
  kind: 'drink',
  name: 'Sora Oat Latte',
  image: '/images/drink-latte.jpg',
  unitPrice: 48000,
  quantity: 1,
  selectedOptions: {
    Size: 'Regular',
    Milk: 'Oat Milk',
  },
};

function DrawerHarness() {
  const { openDrawer } = useCart();

  return (
    <>
      <button type="button" onClick={openDrawer}>
        Open Bag
      </button>
      <CartDrawer />
    </>
  );
}

function renderCartDrawer(seedItems: CartItem[] = []) {
  if (seedItems.length > 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedItems));
  }
  return render(
    <MemoryRouter>
      <CartProvider>
        <DrawerHarness />
      </CartProvider>
    </MemoryRouter>
  );
}

describe('CartDrawer', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows empty state and closes drawer when Browse Menu is clicked', async () => {
    const user = userEvent.setup();
    renderCartDrawer([]);

    await user.click(screen.getByRole('button', { name: 'Open Bag' }));

    const dialog = screen.getByRole('dialog', { name: 'Shopping Bag' });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText(/Your bag is currently empty/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Browse Menu' }));
    expect(screen.queryByRole('dialog', { name: 'Shopping Bag' })).not.toBeInTheDocument();
  });

  it('adjusts quantities with + and - buttons and updates subtotal and delivery hint', async () => {
    const user = userEvent.setup();
    renderCartDrawer([BEAN_ITEM]);

    await user.click(screen.getByRole('button', { name: 'Open Bag' }));

    expect(screen.getByText('Aceh Gayo Highland')).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, node) =>
          node?.tagName === 'P' &&
          /Add\s+Rp\s*155\.000\s+more for complimentary Jabodetabek courier delivery/i.test(
            node.textContent ?? ''
          )
      )
    ).toBeInTheDocument();

    // Increase from 1 to 2 -> subtotal becomes Rp 290.000
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Aceh Gayo Highland' }));
    expect(screen.getByLabelText('Quantity of Aceh Gayo Highland')).toHaveTextContent('2');
    expect(screen.getAllByText(/Rp\s*290\.000/).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(
        (_, node) =>
          node?.tagName === 'P' &&
          /Add\s+Rp\s*10\.000\s+more for complimentary Jabodetabek courier delivery/i.test(
            node.textContent ?? ''
          )
      )
    ).toBeInTheDocument();

    // Increase from 2 to 3 -> subtotal becomes Rp 435.000 (>= 300k)
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Aceh Gayo Highland' }));
    expect(screen.getByLabelText('Quantity of Aceh Gayo Highland')).toHaveTextContent('3');
    expect(screen.getAllByText(/Rp\s*435\.000/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Eligible for complimentary Jabodetabek courier delivery.')).toBeInTheDocument();

    // Decrease from 3 back to 2 -> subtotal returns to Rp 290.000
    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Aceh Gayo Highland' }));
    expect(screen.getByLabelText('Quantity of Aceh Gayo Highland')).toHaveTextContent('2');
    expect(screen.getAllByText(/Rp\s*290\.000/).length).toBeGreaterThanOrEqual(1);
  });

  it('removes items and reveals empty state when last item is removed', async () => {
    const user = userEvent.setup();
    renderCartDrawer([BEAN_ITEM, DRINK_ITEM]);

    await user.click(screen.getByRole('button', { name: 'Open Bag' }));

    expect(screen.getByText(/Pickup at Bar only/i)).toBeInTheDocument();
    expect(screen.getByText(/Rp\s*193\.000/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Sora Oat Latte' }));
    await waitFor(() => {
      expect(screen.queryByText('Sora Oat Latte')).not.toBeInTheDocument();
    });
    expect(screen.getAllByText(/Rp\s*145\.000/).length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole('button', { name: 'Remove Aceh Gayo Highland' }));
    expect(screen.getByText(/Your bag is currently empty/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Browse Menu' })).toBeInTheDocument();
  });
});
