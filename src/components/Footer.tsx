import { Link } from 'react-router-dom';

/**
 * Deep espresso footer with brand colophon, Kemang store hours/address, and quick links.
 */
export function Footer() {
  return (
    <footer className="border-t border-[#3A2B24] bg-[#231915] text-[#F5EFE6]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-2xl leading-none text-[#F5EFE6]">
                Sora
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#DDD3C5]">
                Roastery &amp; Bar
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#DDD3C5]">
              Small-batch specialty coffee roastery and daily espresso bar in
              Kemang, South Jakarta. Roasted weekly for filter and espresso.
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B85D3B]">
              Visit &amp; Hours
            </h2>
            <address className="mt-3 space-y-1.5 text-sm not-italic leading-relaxed text-[#DDD3C5]">
              <p>Jl. Raya Kludan</p>
              <p>Tanggulangin, Sidoarjo, Jawa Timur 12730</p>
              <p className="pt-1 text-[#F5EFE6]">Daily 07:00 &ndash; 21:00 WIB</p>
              <p className="pt-1">
                <a
                  href="mailto:hello@soraroastery.id"
                  className="underline decoration-[#3A2B24] underline-offset-4 transition-colors hover:text-[#F5EFE6] hover:decoration-[#B85D3B]"
                >
                  hello@soraroastery.id
                </a>
              </p>
            </address>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B85D3B]">
              Storefront
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#DDD3C5]">
              <li>
                <Link
                  to="/"
                  className="transition-colors hover:text-[#F5EFE6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B] rounded-md"
                >
                  Storefront &amp; Menu
                </Link>
              </li>
              <li>
                <Link
                  to="/checkout"
                  className="transition-colors hover:text-[#F5EFE6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85D3B] rounded-md"
                >
                  Order Checkout
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#3A2B24] pt-6 text-xs text-[#DDD3C5]/80 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; 2026 Sora Roastery &amp; Bar. All rights reserved.</p>
          <p>Freshly roasted in Sidoarjo &middot; Pickup &amp; Local Courier</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
