"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { LuScanSearch, LuSearch } from 'react-icons/lu';
import { useSuggestProductsQuery } from '@/redux/api/productApi';
import SmartImage from '@/components/shared/SmartImage';



/* ─────────────────────────── suggestion shapes ─────────────────────────── */
interface SuggestProduct {
    _id: string;
    name: string;
    slug: string;
    thumbnail?: string;
    price?: number;
    discount?: number;
}
interface SuggestCategory {
    _id: string;
    name: string;
    slug: string;
}

interface SearchAutocompleteProps {
    /** Shared search text (controlled by Header so both inputs stay in sync). */
    value: string;
    onChange: (v: string) => void;
    /** Submit the full-text search to the listing page. */
    onSubmit: (term: string) => void;
    /** Visual variant — desktop is taller, mobile is compact, phone is a borderless pill. */
    variant?: 'desktop' | 'mobile' | 'phone';
    placeholder?: string;
    /** Slot rendered before the input (e.g. desktop category selector). */
    leading?: React.ReactNode;
    /** Focus the input on mount (used by the header search panel). */
    autoFocus?: boolean;
}

const DEBOUNCE_MS = 300;

const SearchAutocomplete: React.FC<SearchAutocompleteProps> = ({
    value,
    onChange,
    onSubmit,
    variant = 'desktop',
    placeholder = 'Search products, brands, categories…',
    leading,
    autoFocus = false,
}) => {
    const router = useRouter();
    const pathname = usePathname();

    const [open, setOpen] = useState(false);
    const [debounced, setDebounced] = useState('');
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const isPhone = variant === 'phone';
    const isMobile = variant === 'mobile' || isPhone;


    /* debounce the query term ~300ms */
    useEffect(() => {
        const term = value.trim();
        const t = setTimeout(() => setDebounced(term), DEBOUNCE_MS);
        return () => clearTimeout(t);
    }, [value]);

    const trimmed = value.trim();
    const skip = debounced.length === 0;

    const { data, isFetching } = useSuggestProductsQuery(
        { q: debounced, limit: 8 },
        { skip },
    );

    const products: SuggestProduct[] = data?.data?.products ?? [];
    const categories: SuggestCategory[] = data?.data?.categories ?? [];
    const hasResults = products.length > 0 || categories.length > 0;

    /* close on outside click */
    useEffect(() => {
        const onDown = (e: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', onDown);
        return () => document.removeEventListener('mousedown', onDown);
    }, []);

    /* close on route change */
    useEffect(() => {
        setOpen(false);
    }, [pathname]);



    const submit = (term: string) => {
        setOpen(false);
        onSubmit(term);
    };

    const goToProduct = (slug: string) => {
        setOpen(false);
        router.push(`/product/${slug}`);
    };

    const goToCategory = (id: string) => {
        setOpen(false);
        router.push(`/products?category=${id}`);
    };



    const fmtPrice = (p?: number) =>
        typeof p === 'number' ? `৳${p.toLocaleString()}` : '';

    /* ───────────────────────────── render ───────────────────────────── */
    return (
        <div ref={rootRef} className="relative w-full">
            <div
                className={`flex items-center w-full overflow-hidden bg-white transition-shadow duration-200 focus-within:shadow-[0_0_0_3px_rgba(252,214,4,0.3)] ${
                    isPhone ? 'h-10 rounded-full' : isMobile ? 'h-[44px] rounded-[14px]' : 'h-[48px] rounded-2xl'
                }`}
                style={{ border: isPhone ? 'none' : '3px solid var(--search-accent)' }}
            >
                {leading}

                {/* Leading search icon */}
                <LuSearch
                    size={isPhone ? 20 : isMobile ? 16 : 18}
                    className={`shrink-0 ml-3.5 ${isPhone ? 'text-[#21201F]' : 'text-gray-400'}`}
                    strokeWidth={2}
                />

                {/* Text input */}
                <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={(e) => { onChange(e.target.value); setOpen(true); }}
                    onFocus={() => { if (trimmed) setOpen(true); }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') submit(value);
                        else if (e.key === 'Escape') setOpen(false);
                    }}
                    placeholder={placeholder}
                    className={`flex-1 min-w-0 h-full text-gray-700 placeholder-gray-400 focus:outline-none text-sm bg-transparent ${
                        isMobile ? 'px-2.5' : 'px-3'
                    }`}
                    aria-label="Search"
                    autoComplete="off"
                    autoFocus={autoFocus}
                />

                {/* Empty box: scan icon. Once something is typed: the search button. */}
                {trimmed ? (
                    <button
                        type="button"
                        onClick={() => submit(value)}
                        className={`shrink-0 ${isPhone ? 'rounded-full' : 'rounded-[10px]'} text-[#21201F] font-semibold text-sm transition-opacity hover:opacity-90 active:opacity-75 mr-1 ${
                            isMobile ? 'px-3.5 h-[32px]' : 'px-5 h-[36px]'
                        }`}
                        style={{ background: 'var(--search-accent)' }}
                    >
                        Search
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={() => inputRef.current?.focus()}
                        className={`shrink-0 mr-2.5 p-1 ${isPhone ? 'text-[#21201F]' : 'text-[#8C8A87]'} transition-colors hover:text-[#21201F]`}
                        aria-label="Search"
                    >
                        <LuScanSearch size={isMobile ? 20 : 22} strokeWidth={2} />
                    </button>
                )}
            </div>

            {/* ─────────────── Autocomplete dropdown ─────────────── */}
            {open && trimmed.length > 0 && (
                <div className={`absolute top-full ${isPhone ? '-inset-x-[46px]' : 'inset-x-0'} mt-2 bg-white rounded-xl shadow-2xl shadow-gray-900/15 border border-gray-100 z-[60] overflow-hidden max-h-[70vh] overflow-y-auto`}>
                    {/* Loading */}
                    {isFetching && !hasResults && (
                        <div className="px-4 py-6 text-center text-[13px] text-gray-400">
                            Searching…
                        </div>
                    )}

                    {/* No results */}
                    {!isFetching && !hasResults && (
                        <div className="px-4 py-6 text-center text-[13px] text-gray-400">
                            No matches for “{trimmed}”
                        </div>
                    )}

                    {/* Category matches */}
                    {categories.length > 0 && (
                        <div className="py-1.5">
                            <p className="px-4 pt-1 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-gray-400">
                                Categories
                            </p>
                            {categories.map((cat) => (
                                <button
                                    key={cat._id}
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => goToCategory(cat._id)}
                                    className="w-full flex items-center gap-2.5 text-left px-4 py-2 text-[13px] text-gray-700 hover:bg-[#F5F4F2] hover:text-[#21201F] transition-colors"
                                >
                                    <LuSearch size={13} className="shrink-0 text-gray-400" />
                                    <span className="truncate">{cat.name}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Product matches */}
                    {products.length > 0 && (
                        <div className={`py-1.5 ${categories.length > 0 ? 'border-t border-gray-100' : ''}`}>
                            <p className="px-4 pt-1 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-gray-400">
                                Products
                            </p>
                            {products.map((p) => (
                                <button
                                    key={p._id}
                                    type="button"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => goToProduct(p.slug)}
                                    className="w-full flex items-center gap-3 text-left px-4 py-2 hover:bg-[#F5F4F2] transition-colors group"
                                >
                                    <span className="relative shrink-0 w-10 h-10 rounded-md overflow-hidden bg-gray-50 border border-gray-100 flex items-center justify-center">
                                        {p.thumbnail ? (
                                            <SmartImage src={p.thumbnail} alt="" fill sizes="40px" className="object-cover" />
                                        ) : (
                                            <LuSearch size={14} className="text-gray-300" />
                                        )}
                                    </span>
                                    <span className="flex-1 min-w-0">
                                        <span className="block text-[13px] text-gray-700 truncate group-hover:text-[#21201F] transition-colors">
                                            {p.name}
                                        </span>
                                        {typeof p.price === 'number' && (
                                            <span className="block text-[12.5px] font-semibold" style={{ color: '#21201F' }}>
                                                {fmtPrice(p.price)}
                                            </span>
                                        )}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Footer: full search */}
                    {hasResults && (
                        <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => submit(value)}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-[12.5px] font-semibold border-t border-gray-100 hover:bg-[#F5F4F2] transition-colors"
                            style={{ color: '#21201F' }}
                        >
                            <LuSearch size={13} strokeWidth={2.2} />
                            See all results for “{trimmed}”
                        </button>
                    )}
                </div>
            )}


        </div>
    );
};

export default SearchAutocomplete;
