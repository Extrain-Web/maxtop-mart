"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
    LuBadgeCheck, LuChevronLeft, LuChevronRight, LuSmartphone, LuSparkles, LuTags, LuTruck, LuZap,
} from 'react-icons/lu';
import type { IconType } from 'react-icons';
import { useGetSiteContentQuery } from '@/redux/api/siteContentApi';
import { resolveImageUrl } from '@/components/shared/SmartImage';
import PhonePromo from './PhonePromo';

type Banner = { id: string | number; url: string; alt: string; href: string };
type HeroSlide = { imageUrl: string; active?: boolean; order?: number };

// Default banner artwork (public/images). Shown until the admin uploads hero
// slides (Dashboard → Site Content → Hero Slides), which then take over.
const BIG_BANNERS: Banner[] = [
    { id: 1, url: '/images/banner-06.webp', alt: 'Maxtop Mart Global Brands Sale — up to 80% off', href: '/products' },
    { id: 2, url: '/images/banner-05.webp', alt: 'Maxtop Mall — discount up to 40% and extra 15% voucher', href: '/products?sort=-totalSold' },
    { id: 3, url: '/images/banner-04.webp', alt: 'Maxtop Mart PayLater — 0% interest instalments', href: '/products?sort=-createdAt' },
];

const FEATURE_CARDS: { id: string; title: string; subtitle: string; cta: string; icon: IconType; href: string; from: string; to: string }[] = [
    { id: 'authentic', title: 'Maxtop Mall', subtitle: '100% Authentic Brands', cta: 'Shop now', icon: LuBadgeCheck, href: '/products?brand=authentic', from: '#3F6BFF', to: '#1B2FA8' },
    { id: 'free_shipping', title: 'Free Shipping', subtitle: 'Free & Fast Delivery', cta: 'View deals', icon: LuTruck, href: '/products?freeShipping=true', from: '#00A57C', to: '#00664F' },
    { id: 'brands', title: 'Top Brands', subtitle: 'Explore Brands on Maxtop', cta: 'Explore', icon: LuTags, href: '/products', from: '#F0560F', to: '#B92B00' },
    { id: 'services', title: 'Our Services', subtitle: 'Ship for me, quotes & more', cta: 'Learn more', icon: LuSparkles, href: '/services', from: '#A044F5', to: '#5B12A8' },
];

// The same destinations as small icon tiles on phones.
const PHONE_TILES: { id: string; label: string; icon: IconType; href: string; from: string; to: string }[] = [
    { ...FEATURE_CARDS[0], label: 'Mall' },
    { ...FEATURE_CARDS[1], label: 'Free ship' },
    { ...FEATURE_CARDS[2], label: 'Brands' },
    { ...FEATURE_CARDS[3], label: 'Services' },
    { id: 'new_in', label: 'New In', icon: LuZap, href: '/products?sort=-createdAt', from: '#FF4D6D', to: '#C4123A' },
];

const SLIDE_INTERVAL = 4500;

// Tablets show the whole banner (the recommended upload size in the admin panel).
// Phones and desktop use a taller frame, so the far right edge is trimmed there.
const BANNER_ASPECT = 'aspect-[2/1] sm:aspect-[1976/688] lg:aspect-[636/265]';

// The active banner sits in the middle and its neighbours peek in: only a 16px edge
// on phones, about half of each on desktop.
const SLIDE_WIDTH = 'w-[calc(100%-48px)] sm:w-[70%] lg:w-1/2';
const SLIDE_GAP = 'var(--slide-gap)';

export default function HomeHeroBanner() {
    const { data, isLoading } = useGetSiteContentQuery({});
    const banners = useMemo<Banner[]>(() => {
        const uploaded = ((data?.data?.heroSlides || []) as HeroSlide[])
            .filter((s) => s?.imageUrl && s.active !== false)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((s, i) => ({
                id: `slide-${i}-${s.imageUrl}`,
                url: resolveImageUrl(s.imageUrl),
                alt: `Maxtop Mart offer ${i + 1}`,
                href: '/products',
            }));
        if (uploaded.length > 0) return uploaded;
        // While site content loads, hold the space (no flash of the defaults).
        return isLoading ? [] : BIG_BANNERS;
    }, [data, isLoading]);

    const [currentSlide, setCurrentSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const touchStartX = useRef<number | null>(null);
    const count = banners.length;
    // currentSlide runs on without limit in both directions, so the carousel loops
    // endlessly and never has to jump back to the start.
    const active = count > 0 ? ((currentSlide % count) + count) % count : 0;
    const reach = count > 1 ? Math.floor(count / 2) + 2 : 0;
    const positions = count > 0
        ? Array.from({ length: reach * 2 + 1 }, (_, i) => currentSlide - reach + i)
        : [];

    const nextSlide = useCallback(() => count > 0 && setCurrentSlide((p) => p + 1), [count]);
    const prevSlide = useCallback(() => count > 0 && setCurrentSlide((p) => p - 1), [count]);

    // Go to a dot's banner by the shortest way round.
    const goToSlide = (index: number) => {
        let delta = index - active;
        if (delta > count / 2) delta -= count;
        else if (delta < -count / 2) delta += count;
        setCurrentSlide((p) => p + delta);
    };

    useEffect(() => {
        if (isPaused || count < 2) return;
        const timer = setInterval(nextSlide, SLIDE_INTERVAL);
        return () => clearInterval(timer);
    }, [isPaused, nextSlide, count]);

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0].clientX;
    };
    const handleTouchEnd = (e: React.TouchEvent) => {
        if (touchStartX.current === null) return;
        const deltaX = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(deltaX) > 40) (deltaX < 0 ? nextSlide : prevSlide)();
        touchStartX.current = null;
    };

    return (
        <section className="w-full bg-white sm:pt-[10px] lg:pt-[22px] pb-3 sm:pb-5">
            <PhonePromo />

            {/* ── Shortcut tiles (phone) ── */}
            <div className="sm:hidden grid grid-cols-5 gap-1.5 px-4 pt-3.5 pb-3">
                {PHONE_TILES.map((tile) => {
                    const Icon = tile.icon;
                    return (
                        <Link key={tile.id} href={tile.href} className="min-w-0 text-center">
                            <span className="flex h-12 items-center justify-center rounded-2xl bg-[#F5F3F1]">
                                <span
                                    className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
                                    style={{ background: `linear-gradient(135deg, ${tile.from}, ${tile.to})` }}
                                >
                                    <Icon size={20} strokeWidth={2.2} />
                                </span>
                            </span>
                            <span className="mt-1 block truncate text-[11px] font-medium text-[#21201F]">{tile.label}</span>
                        </Link>
                    );
                })}
            </div>

            <div className="container mx-auto px-0 sm:px-4 max-w-[1360px]">
                {/* ── Banner slider ── */}
                <div
                    className="relative -mx-4 sm:mx-0 overflow-hidden sm:rounded-2xl group [--slide-gap:8px] sm:[--slide-gap:20px]"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                >
                    {/* Sets the slider height; the slides themselves are absolutely positioned. */}
                    <div className={`mx-auto ${count === 1 ? 'w-full' : SLIDE_WIDTH} ${BANNER_ASPECT} ${count === 0 ? 'animate-pulse rounded-xl sm:rounded-2xl bg-gray-200' : ''}`} />
                    {positions.map((position) => {
                        const index = ((position % count) + count) % count;
                        const offset = position - currentSlide;
                        const banner = banners[index];
                        return (
                            <Link
                                key={position}
                                href={banner.href}
                                aria-hidden={offset !== 0}
                                tabIndex={offset === 0 ? undefined : -1}
                                className={`absolute top-0 left-1/2 block overflow-hidden rounded-xl sm:rounded-2xl bg-gray-200 transition-[transform,opacity] duration-700 ease-in-out motion-reduce:transition-none ${count === 1 ? 'w-full' : SLIDE_WIDTH} ${BANNER_ASPECT} ${offset === 0 ? 'opacity-100' : 'opacity-50'}`}
                                style={{ transform: `translateX(calc(-50% + ${offset} * (100% + ${SLIDE_GAP})))` }}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={banner.url}
                                    alt={banner.alt}
                                    className="w-full h-full object-cover object-[8%_50%] select-none pointer-events-none"
                                />
                            </Link>
                        );
                    })}

                    {count > 1 && (<>
                    <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); prevSlide(); }}
                        aria-label="Previous slide"
                        className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/30 hover:bg-black/60 text-white backdrop-blur-xs flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 focus-visible:opacity-100 z-10"
                    >
                        <LuChevronLeft size={22} strokeWidth={2.5} />
                    </button>
                    <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); nextSlide(); }}
                        aria-label="Next slide"
                        className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/30 hover:bg-black/60 text-white backdrop-blur-xs flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 focus-visible:opacity-100 z-10"
                    >
                        <LuChevronRight size={22} strokeWidth={2.5} />
                    </button>

                    <div className="absolute bottom-2.5 sm:bottom-4 inset-x-0 flex items-center justify-center gap-1.5 sm:gap-2 z-10 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100">
                        {banners.map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => goToSlide(i)}
                                aria-label={`Go to slide ${i + 1}`}
                                className={`transition-all duration-300 rounded-full ${
                                    i === active ? 'w-6 sm:w-8 h-1.5 sm:h-2 bg-white shadow-md' : 'w-1.5 sm:w-2 h-1.5 sm:h-2 bg-white/50 hover:bg-white/80'
                                }`}
                            />
                        ))}
                    </div>
                    </>)}
                </div>

                {/* ── App strip (tablet; phones have the app bar in the header) ── */}
                <div className="hidden sm:block lg:hidden mt-2.5">
                    <div className="rounded-xl p-2.5 bg-gradient-to-r from-[#2A4CD4] via-[#4338CA] to-[#7C3AED] text-white shadow-sm flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                            <LuSmartphone size={18} />
                        </div>
                        <div className="min-w-0 leading-tight">
                            <p className="text-xs font-black truncate">Maxtop Mart App — coming soon</p>
                            <p className="text-[10.5px] text-white/90 truncate mt-0.5">Free Shipping • Exclusive Vouchers</p>
                        </div>
                    </div>
                </div>

                {/* ── Feature cards (tablet and desktop) ── */}
                <div className="hidden sm:grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mt-3 sm:mt-5">
                    {FEATURE_CARDS.map((card) => {
                        const Icon = card.icon;
                        return (
                            <Link
                                key={card.id}
                                href={card.href}
                                className="rounded-xl sm:rounded-2xl p-3 sm:p-4 text-white shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-200 flex items-center justify-between gap-2 group"
                                style={{ background: `linear-gradient(125deg, ${card.from}, ${card.to})` }}
                            >
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-extrabold text-[13px] sm:text-[18px] leading-tight text-white">{card.title}</h3>
                                    <p className="text-[10px] sm:text-[12.5px] leading-snug text-white/90 font-medium mt-0.5">{card.subtitle}</p>
                                    <span
                                        className="mt-2 sm:mt-2.5 inline-flex items-center gap-0.5 whitespace-nowrap rounded-full bg-white pl-2.5 pr-1.5 sm:pl-3 sm:pr-2 py-0.5 sm:py-1 text-[10.5px] sm:text-[12px] font-bold"
                                        style={{ color: card.to }}
                                    >
                                        {card.cta}
                                        <LuChevronRight size={13} strokeWidth={2.8} className="group-hover:translate-x-0.5 transition-transform duration-200" />
                                    </span>
                                </div>
                                <div
                                    className="w-9 h-9 min-[360px]:w-11 min-[360px]:h-11 sm:w-16 sm:h-16 shrink-0 rounded-xl sm:rounded-2xl bg-white flex items-center justify-center shadow-lg shadow-black/15 group-hover:scale-105 group-hover:-rotate-6 transition-transform duration-300"
                                    style={{ color: card.from }}
                                >
                                    <Icon className="w-5 h-5 min-[360px]:w-6 min-[360px]:h-6 sm:w-8 sm:h-8" strokeWidth={2.2} />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
