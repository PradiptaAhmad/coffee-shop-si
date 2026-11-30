import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('renders HomePage at / with Navbar, active Menu & Beans link, and StoryBand', () => {
    render(<App />);

    const primaryNav = screen.getByRole('navigation', { name: 'Primary navigation' });
    const menuLink = within(primaryNav).getByRole('link', { name: /Menu & Beans/i });
    expect(menuLink).toBeInTheDocument();
    expect(menuLink).toHaveAttribute('href', '/#catalog');

    expect(screen.getByText(/KEMANG · ROASTERY & DAILY BAR/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Roasted for clarity, brewed for the morning table/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('navigates to /checkout via Checkout nav link while keeping Navbar and Footer mounted', async () => {
    const user = userEvent.setup();
    render(<App />);

    const primaryNav = screen.getByRole('navigation', { name: 'Primary navigation' });
    await user.click(within(primaryNav).getByRole('link', { name: 'Checkout' }));

    expect(await screen.findByRole('heading', { name: /Your bag is empty/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Storefront/i })).toHaveAttribute('href', '/');

    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });
});
