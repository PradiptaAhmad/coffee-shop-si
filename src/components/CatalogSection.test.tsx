import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { CartProvider } from '../context/CartContext';
import type { Product } from '../types/shop';
import { CatalogSection } from './CatalogSection';

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'bean-gayo',
    slug: 'aceh-gayo-reserve',
    name: 'Aceh Gayo Reserve',
    subtitle: 'Full-bodied highland lot with warm spice finish',
    description: 'Roasted in small batches for espresso and rich filter brews.',
    kind: 'bean',
    origin: 'Aceh Gayo',
    process: 'Washed',
    roastLevel: 'Medium',
    tastingNotes: ['Dark Chocolate', 'Cedar', 'Molasses'],
    basePrice: 145000,
    image: '/images/bean-gayo.jpg',
    weightOptions: [
      { label: '200g', priceDelta: 0 },
      { label: '500g', priceDelta: 180000 },
      { label: '1kg', priceDelta: 420000 },
    ],
    grindOptions: ['Whole Bean', 'Pour Over', 'Espresso', 'French Press'],
  },
  {
    id: 'bean-ethiopia',
    slug: 'yirgacheffe-kochere',
    name: 'Yirgacheffe Kochere',
    subtitle: 'Fragrant florals and bright stone-fruit acidity',
    description: 'Lightly roasted to preserve delicate jasmine aromatics.',
    kind: 'bean',
    origin: 'Ethiopia Yirgacheffe',
    process: 'Natural',
    roastLevel: 'Light',
    tastingNotes: ['Jasmine', 'Bergamot', 'White Peach'],
    basePrice: 165000,
    image: '/images/bean-ethiopia.jpg',
    weightOptions: [
      { label: '200g', priceDelta: 0 },
      { label: '500g', priceDelta: 200000 },
    ],
    grindOptions: ['Whole Bean', 'Pour Over'],
  },
  {
    id: 'drink-latte',
    slug: 'sora-signature-latte',
    name: 'Sora Signature Latte',
    subtitle: 'Double ristretto over silky steamed or chilled milk',
    description: 'Balanced house espresso paired with natural palm caramel.',
    kind: 'drink',
    serving: 'Hot / Iced',
    tastingNotes: ['Caramel', 'Toasted Hazelnut'],
    basePrice: 42000,
    image: '/images/drink-latte.jpg',
    sizeOptions: [
      { label: 'Regular', priceDelta: 0 },
      { label: 'Large', priceDelta: 8000 },
    ],
    milkOptions: [
      { label: 'Fresh Milk', priceDelta: 0 },
      { label: 'Oat Milk', priceDelta: 10000 },
      { label: 'No Milk', priceDelta: 0 },
    ],
    sugarLevels: ['Normal', 'Less Sugar', 'No Sugar'],
    iceLevels: ['Normal', 'Less Ice', 'No Ice'],
  },
  {
    id: 'gear-v60',
    slug: 'ceramic-v60-dripper',
    name: 'Ceramic V60 Dripper',
    subtitle: 'Spiral-ribbed porcelain cone for clean pour-over extraction',
    description: 'Crafted for thermal stability on the brew bar.',
    kind: 'gear',
    material: 'Arita Porcelain',
    basePrice: 320000,
    image: '/images/gear-v60.jpg',
    variants: [
      { label: 'Size 01', priceDelta: 0 },
      { label: 'Size 02', priceDelta: 45000 },
    ],
  },
  {
    id: 'pastry-kouign',
    slug: 'salted-kouign-amann',
    name: 'Salted Kouign-Amann',
    subtitle: 'Caramelized laminated pastry with sea salt flakes',
    description: 'Baked each morning for crisp caramelized edges.',
    kind: 'pastry',
    allergens: ['Wheat', 'Dairy'],
    warmUpAvailable: true,
    basePrice: 38000,
    image: '/images/pastry-kouign.jpg',
  },
];

function renderCatalog(products: Product[] = MOCK_PRODUCTS) {
  return render(
    <CartProvider>
      <CatalogSection products={products} />
    </CartProvider>
  );
}

describe('CatalogSection & ProductModal', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('filters products by category tabs', async () => {
    const user = userEvent.setup();
    renderCatalog();

    expect(screen.getByText('Aceh Gayo Reserve')).toBeInTheDocument();
    expect(screen.getByText('Sora Signature Latte')).toBeInTheDocument();
    expect(screen.getByText('Ceramic V60 Dripper')).toBeInTheDocument();
    expect(screen.getByText('Salted Kouign-Amann')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Cafe Drinks' }));

    expect(screen.getByText('Sora Signature Latte')).toBeInTheDocument();
    expect(screen.queryByText('Aceh Gayo Reserve')).not.toBeInTheDocument();
    expect(screen.queryByText('Ceramic V60 Dripper')).not.toBeInTheDocument();
    expect(screen.queryByText('Salted Kouign-Amann')).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Roastery Beans' }));

    expect(screen.getByText('Aceh Gayo Reserve')).toBeInTheDocument();
    expect(screen.getByText('Yirgacheffe Kochere')).toBeInTheDocument();
    expect(screen.queryByText('Sora Signature Latte')).not.toBeInTheDocument();
  });

  it('shows roast level pills for All and Roastery Beans, hides them for Cafe Drinks, and filters beans accurately', async () => {
    const user = userEvent.setup();
    renderCatalog();

    expect(
      screen.getByRole('group', { name: /roast level/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Cafe Drinks' }));
    expect(
      screen.queryByRole('group', { name: /roast level/i })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Roastery Beans' }));
    const roastGroup = screen.getByRole('group', { name: /roast level/i });
    expect(roastGroup).toBeInTheDocument();

    await user.click(within(roastGroup).getByRole('button', { name: 'Light' }));

    expect(screen.getByText('Yirgacheffe Kochere')).toBeInTheDocument();
    expect(screen.queryByText('Aceh Gayo Reserve')).not.toBeInTheDocument();
  });

  it('supports live keyword search by tasting note or origin and resets filters from the empty state', async () => {
    const user = userEvent.setup();
    renderCatalog();

    const searchInput = screen.getByLabelText(
      /search coffee, origins, or notes/i
    );

    await user.type(searchInput, 'Bergamot');

    expect(screen.getByText('Yirgacheffe Kochere')).toBeInTheDocument();
    expect(screen.queryByText('Aceh Gayo Reserve')).not.toBeInTheDocument();
    expect(screen.queryByText('Sora Signature Latte')).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'Nonexistent Roastery Item');

    expect(
      screen.getByText(/no offerings match your selection/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset filters/i }));

    expect(searchInput).toHaveValue('');
    expect(screen.getByText('Aceh Gayo Reserve')).toBeInTheDocument();
    expect(screen.getByText('Sora Signature Latte')).toBeInTheDocument();
    expect(screen.getByText('Salted Kouign-Amann')).toBeInTheDocument();
  });

  it('opens ProductModal for a bean, updates live price when selecting 500g, and adds to cart', async () => {
    const user = userEvent.setup();
    renderCatalog();

    await user.click(screen.getByText('Aceh Gayo Reserve'));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByTestId('modal-live-price')).toHaveTextContent(
      /145\.000/
    );

    await user.click(within(dialog).getByRole('button', { name: /500g/i }));

    expect(within(dialog).getByTestId('modal-live-price')).toHaveTextContent(
      /325\.000/
    );

    await user.click(
      within(dialog).getByRole('button', { name: /add to bag/i })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await waitFor(() => {
      const saved = JSON.parse(
        window.localStorage.getItem('sora_cart_v1') ?? '[]'
      );
      expect(saved).toHaveLength(1);
      expect(saved[0]).toMatchObject({
        productId: 'bean-gayo',
        unitPrice: 325000,
        quantity: 1,
      });
    });
  });

  it('opens ProductModal for a drink, toggles Iced to show ice levels, updates live price with Large + Oat Milk, and adds to cart', async () => {
    const user = userEvent.setup();
    renderCatalog();

    await user.click(screen.getByText('Sora Signature Latte'));

    const dialog = screen.getByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: /^Hot$/i }));
    expect(
      within(dialog).queryByRole('group', { name: /ice level/i })
    ).not.toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /^Iced$/i }));
    expect(
      within(dialog).getByRole('group', { name: /ice level/i })
    ).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Large/i }));
    await user.click(within(dialog).getByRole('button', { name: /Oat Milk/i }));

    expect(within(dialog).getByTestId('modal-live-price')).toHaveTextContent(
      /60\.000/
    );

    await user.click(
      within(dialog).getByRole('button', { name: /add to bag/i })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await waitFor(() => {
      const saved = JSON.parse(
        window.localStorage.getItem('sora_cart_v1') ?? '[]'
      );
      expect(saved).toHaveLength(1);
      expect(saved[0]).toMatchObject({
        productId: 'drink-latte',
        unitPrice: 60000,
        quantity: 1,
      });
    });
  });
});
