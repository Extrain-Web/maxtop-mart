"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LuChevronRight } from 'react-icons/lu';

// Artwork is the right-hand side of the existing banners, faded into `color`.
const PROMOS: { title: string; subtitle: string; href: string; image: string; color: string }[] = [
    { title: 'PayLater: 0% interest', subtitle: 'Up to 12 months', href: '/products?sort=-createdAt', image: '/images/banner-04.webp', color: '#1626D2' },
    { title: 'Global Brands Sale', subtitle: 'Up to 80% off', href: '/products', image: '/images/banner-06.webp', color: '#C8000B' },
    { title: 'Maxtop Mall', subtitle: 'Discount up to 40%', href: '/products?sort=-totalSold', image: '/images/banner-05.webp', color: '#E232A6' },
];

const PROMO_INTERVAL = 4500;

// Fade the artwork out on the left and at the top, where it meets the header.
const ART_MASK = 'linear-gradient(to right, transparent, black 40%), linear-gradient(to bottom, transparent, black 45%)';

/** Colour of the first promo — the header uses it until this component has mounted. */
export const FIRST_PROMO_COLOR = PROMOS[0].color;

/**
 * Phone only: the lower half of the coloured block that starts in the header.
 * The active colour is shared with the header through the --phone-hero variable.
 */
export default function PhonePromo() {
    const [active, setActive] = useState(0);
    const color = PROMOS[active].color;

    useEffect(() => {
        const timer = setInterval(() => setActive((i) => (i + 1) % PROMOS.length), PROMO_INTERVAL);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        document.documentElement.style.setProperty('--phone-hero', color);
    }, [color]);

    // Other pages fall back to the header's own colour.
    useEffect(() => () => { document.documentElement.style.removeProperty('--phone-hero'); }, []);

    return (
        <div
            className="sm:hidden relative h-[84px] overflow-hidden rounded-b-[24px] text-white transition-colors duration-500"
            style={{ backgroundColor: color }}
        >
            {PROMOS.map((promo, i) => (
                <Link
                    key={promo.title}
                    href={promo.href}
                    aria-hidden={i !== active}
                    tabIndex={i === active ? undefined : -1}
                    className={`absolute inset-0 transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                >
                    <span
                        aria-hidden
                        className="absolute inset-y-0 right-0 bg-no-repeat"
                        style={{
                            width: '42%',
                            backgroundImage: `url(${promo.image})`,
                            backgroundSize: 'auto 112%',
                            backgroundPosition: '100% 50%',
                            maskImage: ART_MASK,
                            WebkitMaskImage: ART_MASK,
                            maskComposite: 'intersect',
                            WebkitMaskComposite: 'source-in',
                        }}
                    />
                    <span className="absolute left-5 top-2.5">
                        <span className="block text-[18px] font-extrabold leading-tight">{promo.title}</span>
                        <span className="mt-1 flex items-center gap-1.5 text-[13px] font-medium">
                            {promo.subtitle}
                            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white" style={{ color: promo.color }}>
                                <LuChevronRight size={10} strokeWidth={3.5} />
                            </span>
                        </span>
                    </span>
                </Link>
            ))}
            <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-1">
                {PROMOS.map((promo, i) => (
                    <span key={promo.title} className={`h-1 w-1 rounded-full ${i === active ? 'bg-white' : 'bg-white/45'}`} />
                ))}
            </div>
        </div>
    );
}
