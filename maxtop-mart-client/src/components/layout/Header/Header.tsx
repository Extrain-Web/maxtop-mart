"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore, Suspense } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
    LuUser, LuHeart, LuShoppingCart, LuMenu, LuX,
    LuChevronDown, LuChevronRight, LuLayoutGrid, LuCrown, LuStar, LuSparkles,
    LuHeadphones, LuGlobe, LuTruck, LuShieldCheck, LuSmartphone,
    LuTag, LuBox, LuLogOut, LuLogIn,
} from 'react-icons/lu';
import { FaBasketShopping, FaBox, FaCrown, FaHeadset, FaHeart, FaStar, FaTableCellsLarge, FaWandMagicSparkles } from 'react-icons/fa6';
import { useAppSelector, useAppDispatch } from '@/redux';
import { useGetCategoriesQuery } from '@/redux/api/categoryApi';
import { useGetSiteContentQuery } from '@/redux/api/siteContentApi';
import { logout } from '@/redux/slices/authSlice';
import Logo from '@/components/shared/Logo';
import SmartImage from '@/components/shared/SmartImage';
import SearchAutocomplete from '@/components/shared/SearchAutocomplete';
import { FIRST_PROMO_COLOR } from '@/components/home/PhonePromo';

interface Category {
    _id: string;
    name: string;
    slug: string;
    icon?: string;
    createdAt?: string;
}

interface HeaderUser {
    name?: string;
    email?: string;
    avatar?: string;
}

const ICON_SIZE = 18;
const TOP_SELLING_HREF = '/products?sort=-totalSold';
const FIVE_STAR_HREF = '/products?sort=-rating';
const NEW_IN_HREF = '/products?sort=-createdAt';

/* Light header: white with a cream strip on top and yellow accents */
const BRAND_YELLOW = '#FCD604'; // search box, drawer header
const TOPBAR_BG = '#FCEED4';   // cream utility bar

const CategoryIcon: React.FC<{ icon?: string; size?: number; className?: string }> = ({ size = ICON_SIZE, className }) =>
    <LuTag size={size} strokeWidth={1.9} className={className} />;

const CountBadge: React.FC<{ count: number }> = ({ count }) => (
    <span className="pointer-events-none absolute -top-2 -right-2.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none shadow bg-[#fb7701] text-white">
        {count > 99 ? '99+' : count}
    </span>
);

interface MobileDrawerProps {
    open: boolean;
    onClose: () => void;
    categories: Category[];
    contactPhone: string;
    pathname: string;
    isAuthenticated: boolean;
    user: HeaderUser | null;
    dashboardHref: string;
    onLogout: () => void;
}

const subscribeNoop = () => () => {};

const MobileDrawer: React.FC<MobileDrawerProps> = ({
    open, onClose, categories, contactPhone, pathname, isAuthenticated, user, dashboardHref, onLogout,
}) => {
    const isClient = useSyncExternalStore(subscribeNoop, () => true, () => false);
    const closeButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 320);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.clearTimeout(focusTimer);
        };
    }, [open]);

    if (!isClient) return null;

    const item = (href: string, label: string, icon: React.ReactNode, extra?: React.ReactNode) => {
        const active = pathname === href;
        return (
            <Link
                key={href}
                href={href}
                onClick={onClose}
                className={`flex items-center gap-3 px-5 py-3 text-[14px] font-medium transition-colors ${
                    active ? 'bg-[#FFF8D1] text-[#21201F] font-semibold' : 'text-gray-800 hover:bg-[#F5F4F2]'
                }`}
            >
                <span className={active ? 'text-[#21201F]' : 'text-gray-400'}>{icon}</span>
                <span className="truncate">{label}</span>
                {extra}
            </Link>
        );
    };

    const sectionLabel = (text: string) => (
        <p className="px-5 pb-1 pt-4 text-[10.5px] font-semibold uppercase tracking-wider text-gray-400">{text}</p>
    );

    return createPortal(
        <div
            id="mobile-drawer"
            className={`fixed inset-0 z-[10001] lg:hidden ${open ? '' : 'pointer-events-none'}`}
            aria-hidden={!open}
            inert={!open}
        >
            <div
                onClick={onClose}
                className={`absolute inset-0 bg-black/55 transition-opacity duration-300 ease-out ${open ? 'opacity-100' : 'opacity-0'}`}
            />
            <aside
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
                className={`absolute left-0 top-0 flex h-full w-[300px] max-w-[85vw] flex-col bg-white transition-transform duration-300 ease-out will-change-transform ${
                    open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
                }`}
            >
                <div className="flex h-[60px] shrink-0 items-center justify-between px-4 text-[#21201F]" style={{ background: BRAND_YELLOW }}>
                    <Link href="/" onClick={onClose} aria-label="Home">
                        <Logo imgClassName="h-[48px]" />
                    </Link>
                    <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={onClose}
                        aria-label="Close menu"
                        className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-black/5"
                    >
                        <LuX size={22} />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto pb-4" aria-label="Mobile menu">
                    {sectionLabel('Discover')}
                    {item(TOP_SELLING_HREF, 'Best-Selling Items', <LuCrown size={18} />)}
                    {item(FIVE_STAR_HREF, '5-Star Rated', <LuStar size={18} />)}
                    {item(NEW_IN_HREF, 'New In', <LuSparkles size={18} />)}

                    {sectionLabel('Categories')}
                    {item('/products', 'All Products', <LuLayoutGrid size={18} />, (
                        <span className="ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FCD604] text-[#21201F]">
                            All
                        </span>
                    ))}
                    {categories.map((cat) =>
                        item(
                            `/products?category=${cat._id}`,
                            cat.name,
                            <CategoryIcon icon={cat.icon} size={18} />,
                        ),
                    )}

                    {sectionLabel('Account')}
                    {isAuthenticated && user ? (
                        <>
                            <div className="flex items-center gap-3 px-5 py-2.5">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FCD604] text-[#21201F]">
                                    <LuUser size={18} />
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-gray-800">{user.name || 'User'}</p>
                                    <p className="truncate text-xs text-gray-500">{user.email}</p>
                                </div>
                            </div>
                            {item(dashboardHref, 'Orders & Account', <LuLayoutGrid size={18} />)}
                            {item('/dashboard/user/orders', 'My Orders', <LuBox size={18} />)}
                            {item('/wishlist', 'Wishlist', <LuHeart size={18} />)}
                            <button
                                type="button"
                                onClick={() => { onClose(); onLogout(); }}
                                className="flex w-full items-center gap-3 px-5 py-3 text-[14px] font-medium text-red-500 transition-colors hover:bg-red-50"
                            >
                                <LuLogOut size={18} /> Logout
                            </button>
                        </>
                    ) : (
                        item('/login', 'Sign in / Register', <LuLogIn size={18} />)
                    )}
                </nav>

                {contactPhone && (
                    <a
                        href={`tel:${contactPhone}`}
                        className="flex shrink-0 items-center gap-2 border-t border-gray-100 px-5 py-3.5 text-[13.5px] font-medium text-gray-600 transition-colors hover:text-[#21201F]"
                    >
                        <LuHeadphones size={15} strokeWidth={2} /> {contactPhone}
                    </a>
                )}
            </aside>
        </div>,
        document.body,
    );
};

const HeaderInner: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [catOpen, setCatOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const profileRef = useRef<HTMLDivElement>(null);
    const catRef = useRef<HTMLDivElement>(null);

    const cartCount = useAppSelector((state) => state.cart.items.length);
    const { user, isAuthenticated } = useAppSelector((state) => state.auth);
    const dispatch = useAppDispatch();
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();

    const { data: categoriesData } = useGetCategoriesQuery({ menu: true });
    const categories: Category[] = useMemo(() => categoriesData?.data || [], [categoriesData]);
    const { data: siteContentRes } = useGetSiteContentQuery({});
    const contactPhone: string = siteContentRes?.data?.contact?.phone || '';

    const [panelsPath, setPanelsPath] = useState(pathname);
    if (pathname !== panelsPath) {
        setPanelsPath(pathname);
        setMobileOpen(false);
        setProfileOpen(false);
        setCatOpen(false);
    }

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        const onMouseDown = (e: MouseEvent) => {
            const target = e.target as Node;
            if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
            if (catRef.current && !catRef.current.contains(target)) setCatOpen(false);
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setProfileOpen(false);
                setCatOpen(false);
                setMobileOpen(false);
            }
        };
        document.addEventListener('mousedown', onMouseDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('mousedown', onMouseDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, []);

    const handleLogout = () => {
        dispatch(logout());
        localStorage.removeItem('token');
        setProfileOpen(false);
        router.push('/');
    };

    const handleSearch = (rawTerm?: string) => {
        const term = (rawTerm ?? searchQuery).trim();
        if (!term) return;
        router.push(`/products?q=${encodeURIComponent(term)}`);
    };

    const dashboardHref = user?.role === 'admin' || user?.role === 'superadmin' ? '/dashboard/admin' : '/dashboard/user';
    const isHome = pathname === '/';
    const supportHref = contactPhone ? `tel:${contactPhone}` : '/services';

    const navLink = 'flex items-center gap-1.5 whitespace-nowrap text-[14px] font-medium text-[#21201F] transition-colors hover:text-gray-500';
    const actionLink = 'flex flex-col items-center gap-0.5 whitespace-nowrap text-[12px] font-medium text-[#8C8A87] transition-colors hover:text-[#21201F]';
    const accountButton = 'flex h-11 items-center gap-2 whitespace-nowrap rounded-xl bg-[#F0EFEC] px-4 text-[14px] font-semibold text-[#21201F] transition-colors hover:bg-[#E5E3DE]';
    const menuItem = 'flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] text-gray-700 transition-colors hover:bg-[#F5F4F2] hover:text-[#21201F]';

    const isActive = (href: string) => {
        const [base, query] = href.split('?');
        if (pathname !== base) return false;
        if (!query) return true;
        const key = query.split('=')[0];
        const val = decodeURIComponent(query.split('=')[1] ?? '');
        return searchParams.get(key) === val;
    };

    return (
        <header
            className={`sticky top-[-89px] sm:top-0 z-50 sm:bg-white transition-shadow duration-300 ${
                scrolled ? 'sm:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)]' : 'sm:shadow-[0_1px_0_#F2F2F2]'
            }`}
        >
            {/* ───────── Top utility bar (cream) ───────── */}
            <div className="hidden md:block text-[#21201F]" style={{ background: TOPBAR_BG }}>
                <div className="container mx-auto px-4 flex items-center justify-between gap-6 py-1.5">
                    <div className="flex items-center gap-5 lg:gap-7 shrink-0 whitespace-nowrap">
                        <Link href={NEW_IN_HREF} className="flex items-center gap-2 group">
                            <LuTruck size={20} strokeWidth={1.8} className="text-[#21201F]" />
                            <span className="leading-tight">
                                <span className="flex items-center gap-1 text-[12.5px] font-semibold group-hover:underline">
                                    Free shipping <LuChevronDown size={12} className="-rotate-90" />
                                </span>
                                <span className="block text-[10.5px] text-gray-600">Min. order value ৳2000</span>
                            </span>
                        </Link>
                        <div className="flex items-center gap-2">
                            <LuShieldCheck size={20} strokeWidth={1.8} className="text-[#21201F]" />
                            <span className="leading-tight">
                                <span className="block text-[12.5px] font-semibold">Delivery guarantee</span>
                                <span className="block text-[10.5px] text-gray-600">Refund for any issues</span>
                            </span>
                        </div>
                        <div className="hidden lg:flex items-center gap-2">
                            <LuSmartphone size={20} strokeWidth={1.8} className="text-[#21201F]" />
                            <span className="text-[12.5px] font-semibold">Get the App</span>
                        </div>
                    </div>

                    {/* Seller banner */}
                    <Link
                        href="/services"
                        className="flex items-center gap-3 rounded-full bg-white/60 py-1 pl-4 pr-1 transition-colors hover:bg-white"
                    >
                        <span className="text-[12px] font-medium leading-tight text-right">
                            Start Selling to Thousands of<br className="hidden xl:block" /> Buyers on Maxtop Mart
                        </span>
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-[#FCD604] px-3.5 py-1.5 text-[12.5px] font-bold text-[#21201F] transition-colors hover:bg-[#F2CC00]">
                            Join Now
                        </span>
                    </Link>
                </div>
            </div>

            {/* ───────── Main nav (white) ───────── */}
            <div className="text-[#21201F]">

                {/* ========== PHONE (<sm) ==========
                    The app bar and the delivery row (89px) scroll away; the search row
                    stays, see the negative sticky offset on <header>. */}
                <div className="sm:hidden">
                    {/* App bar */}
                    <div className="flex h-[49px] items-center justify-between gap-3 bg-white px-3">
                        <Link href="/" className="min-w-0 leading-none" aria-label="Home" onClick={() => setSearchQuery('')}>
                            <Logo size={30} />
                            <span className="block truncate text-[10px] text-gray-500">Free Shipping • Exclusive Vouchers</span>
                        </Link>
                        <span className="shrink-0 rounded-[10px] bg-[#FCD604] px-3 py-2 text-[12px] font-semibold">App coming soon</span>
                    </div>

                    {/* On the home page this block continues into <PhonePromo>, which sets --phone-hero. */}
                    <div
                        className={`px-4 transition-colors duration-500 ${isHome ? '' : 'rounded-b-[20px]'}`}
                        style={{ backgroundColor: isHome ? `var(--phone-hero, ${FIRST_PROMO_COLOR})` : BRAND_YELLOW }}
                    >
                        {/* Delivery row */}
                        <div className={`flex h-10 items-center justify-between gap-3 ${isHome ? 'text-white' : ''}`}>
                            <Link href={NEW_IN_HREF} className="flex min-w-0 items-center gap-1 text-[13px] font-semibold">
                                <span className="truncate">Free shipping over ৳2000</span> <LuChevronRight size={14} className="shrink-0" />
                            </Link>
                            <Link href={TOP_SELLING_HREF} className="flex h-6 shrink-0 items-center gap-1 rounded-full bg-white px-2.5 text-[12.5px] font-bold text-[#21201F]">
                                Best-Selling <FaCrown size={13} className="text-[#FF5226]" />
                            </Link>
                        </div>

                        {/* Menu, search, support */}
                        <div className="flex h-14 items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => setMobileOpen(true)}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white active:bg-gray-100"
                                aria-label="Open sidebar menu"
                            >
                                <LuLayoutGrid size={19} strokeWidth={2.2} />
                            </button>
                            <div className="min-w-0 flex-1" style={{ '--search-accent': BRAND_YELLOW } as React.CSSProperties}>
                                <SearchAutocomplete
                                    variant="phone"
                                    placeholder="Search Maxtop Mart"
                                    value={searchQuery}
                                    onChange={setSearchQuery}
                                    onSubmit={handleSearch}
                                />
                            </div>
                            <a href={supportHref} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white active:bg-gray-100" aria-label="Support">
                                <FaHeadset size={18} />
                            </a>
                        </div>
                    </div>
                </div>

                {/* ========== TABLET (sm–lg) ========== */}
                <div className="hidden sm:block lg:hidden">
                    {/* Row 1: Left (Menu + Logo), Right (User + Cart) */}
                    <div className="container mx-auto px-3 flex h-[52px] items-center justify-between gap-3">
                        {/* Left: Sidebar Toggle + Brand Logo */}
                        <div className="flex items-center gap-2 min-w-0">
                            <button
                                type="button"
                                onClick={() => setMobileOpen(true)}
                                className="shrink-0 flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-gray-100 active:bg-gray-200"
                                aria-label="Open sidebar menu"
                            >
                                <LuMenu size={23} strokeWidth={2} />
                            </button>

                            <Link
                                href="/"
                                className="shrink-0 flex items-center"
                                aria-label="Home"
                                onClick={() => setSearchQuery('')}
                            >
                                <Logo size={24} imgClassName="h-[36px]" />
                            </Link>
                        </div>

                        {/* Right: Account & Cart */}
                        <div className="flex items-center gap-1.5 shrink-0">
                            <Link
                                href={isAuthenticated ? dashboardHref : '/login'}
                                className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-gray-100"
                                aria-label="Account"
                            >
                                <LuUser size={21} strokeWidth={1.9} />
                            </Link>

                            <Link
                                href="/cart"
                                className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-gray-100"
                                aria-label={`Cart, ${cartCount} items`}
                            >
                                <span className="relative">
                                    <LuShoppingCart size={21} strokeWidth={1.9} />
                                    <CountBadge count={cartCount} />
                                </span>
                            </Link>
                        </div>
                    </div>

                    {/* Row 2: Full-width inline search */}
                    <div className="container mx-auto px-3 pb-2.5 pt-0.5">
                        <div className="w-full" style={{ '--search-accent': BRAND_YELLOW } as React.CSSProperties}>
                            <SearchAutocomplete
                                variant="mobile"
                                value={searchQuery}
                                onChange={setSearchQuery}
                                onSubmit={handleSearch}
                            />
                        </div>
                    </div>
                </div>

                {/* ========== DESKTOP (lg+) ========== */}
                <div className="hidden lg:block">
                    {/* Row 1: logo, categories button, search, actions */}
                    <div className="container mx-auto px-4 flex h-[72px] items-center gap-3">
                        {/* Logo */}
                        <Link href="/" className="shrink-0 flex items-center mr-4 xl:mr-6" aria-label="Home" onClick={() => setSearchQuery('')}>
                            <Logo imgClassName="h-[48px]" />
                        </Link>

                        {/* Categories dropdown */}
                        <div className="relative shrink-0" ref={catRef}>
                            <button
                                type="button"
                                onClick={() => setCatOpen((o) => !o)}
                                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCD604] text-[#21201F] transition-colors hover:bg-[#F2CC00]"
                                aria-label="Categories"
                                aria-haspopup="menu"
                                aria-expanded={catOpen}
                            >
                                {catOpen ? <LuX size={22} strokeWidth={2.2} /> : <LuMenu size={22} strokeWidth={2.2} />}
                            </button>
                            {catOpen && (
                                <div className="absolute left-0 top-full z-[70] mt-3 w-64 overflow-hidden rounded-xl border border-gray-100 bg-white py-1.5 shadow-2xl shadow-black/20">
                                    <div className="max-h-80 overflow-y-auto">
                                        <Link href="/products" className={`${menuItem} font-medium`}>
                                            <LuLayoutGrid size={15} /> All Products
                                        </Link>
                                        {categories.map((cat) => (
                                            <Link key={cat._id} href={`/products?category=${cat._id}`} className={menuItem}>
                                                <CategoryIcon icon={cat.icon} size={15} className="text-gray-400" />
                                                <span className="truncate">{cat.name}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Search */}
                        {/* min-w-0 lets the search shrink instead of pushing the row past the viewport. */}
                        <div className="flex-1 min-w-0" style={{ '--search-accent': BRAND_YELLOW } as React.CSSProperties}>
                            <SearchAutocomplete
                                variant="desktop"
                                value={searchQuery}
                                onChange={setSearchQuery}
                                onSubmit={handleSearch}
                            />
                        </div>

                        {/* Right actions */}
                        <div className="flex items-center gap-5 xl:gap-7 shrink-0 ml-3 xl:ml-5">
                            <Link href="/dashboard/user/orders" className={actionLink}>
                                <FaBox size={20} /> Orders
                            </Link>
                            <Link href="/wishlist" className={actionLink}>
                                <FaHeart size={20} /> Wishlist
                            </Link>
                            <a href={supportHref} className={actionLink}>
                                <FaHeadset size={20} /> Support
                            </a>
                            <Link href="/cart" className={actionLink} aria-label={`Cart, ${cartCount} items`}>
                                <span className="relative">
                                    <FaBasketShopping size={20} />
                                    <CountBadge count={cartCount} />
                                </span>
                                Cart
                            </Link>

                            {isAuthenticated && user ? (
                                <div className="relative" ref={profileRef}>
                                    <button
                                        type="button"
                                        onClick={() => setProfileOpen((o) => !o)}
                                        className={accountButton}
                                        aria-haspopup="menu"
                                        aria-expanded={profileOpen}
                                    >
                                        {user.avatar
                                            ? <SmartImage src={user.avatar} alt="" width={24} height={24} className="h-6 w-6 rounded-full object-cover" />
                                            : <LuUser size={18} strokeWidth={2} />}
                                        <span className="max-w-[90px] truncate">{user.name?.split(' ')[0] || 'Account'}</span>
                                        <LuChevronDown size={14} className={`transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                                    </button>
                                    {profileOpen && (
                                        <div className="absolute right-0 top-full z-[70] mt-3 w-60 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-2xl shadow-black/25">
                                            <div className="border-b border-gray-100 bg-[#FFF8D1] px-4 py-3.5">
                                                <p className="truncate text-sm font-bold text-gray-800">{user.name || 'User'}</p>
                                                <p className="mt-0.5 truncate text-xs text-gray-500">{user.email}</p>
                                            </div>
                                            <div className="py-1.5">
                                                <Link href={dashboardHref} className={menuItem}><LuLayoutGrid size={15} /> Orders & Account</Link>
                                                <Link href="/dashboard/user/orders" className={menuItem}><LuBox size={15} /> My Orders</Link>
                                                <Link href="/wishlist" className={menuItem}><LuHeart size={15} /> Wishlist</Link>
                                            </div>
                                            <div className="border-t border-gray-100 py-1.5">
                                                <button
                                                    type="button"
                                                    onClick={handleLogout}
                                                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-[13.5px] text-red-500 transition-colors hover:bg-red-50"
                                                >
                                                    <LuLogOut size={15} /> Logout
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <Link href="/login" className={accountButton} aria-label="Sign in / Register">
                                    Sign in
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Row 2: quick links */}
                    <nav className="container mx-auto px-4 flex h-[44px] items-center justify-between gap-6 pb-2" aria-label="Primary">
                        <div className="flex items-center gap-6 xl:gap-7">
                            <Link href={TOP_SELLING_HREF} className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FF5226] px-3.5 py-1 text-[13.5px] font-bold italic text-white transition-colors hover:bg-[#EB4218]">
                                <LuCrown size={16} strokeWidth={2.2} /> Best-Selling Items
                            </Link>
                            <Link href={FIVE_STAR_HREF} className={`${navLink} ${isActive(FIVE_STAR_HREF) ? 'font-bold' : ''}`}>
                                <FaStar size={17} /> 5-Star Rated
                            </Link>
                            <Link href={NEW_IN_HREF} className={`${navLink} ${isActive(NEW_IN_HREF) ? 'font-bold' : ''}`}>
                                <FaWandMagicSparkles size={17} /> New In
                            </Link>
                            <Link href="/products" className={navLink}>
                                <FaTableCellsLarge size={17} /> All Products
                            </Link>
                        </div>
                        <div className="flex items-center gap-6 xl:gap-7">
                            <Link href="/services" className={navLink}>Our Services</Link>
                            <Link href="/ship-for-me" className={navLink}>Ship for Me</Link>
                            {/* Language (no switcher yet) — only shown on very wide screens. */}
                            <button type="button" className={navLink.replace(/^flex /, 'hidden 2xl:flex ')}>
                                <LuGlobe size={18} strokeWidth={1.9} /> English
                            </button>
                        </div>
                    </nav>
                </div>
            </div>

            {/* Mobile drawer */}
            <MobileDrawer
                open={mobileOpen}
                onClose={() => setMobileOpen(false)}
                categories={categories}
                contactPhone={contactPhone}
                pathname={pathname}
                isAuthenticated={isAuthenticated}
                user={user}
                dashboardHref={dashboardHref}
                onLogout={handleLogout}
            />
        </header>
    );
};

const Header: React.FC = () => {
    return (
        <Suspense fallback={<div className="h-[145px] sm:h-[108px] md:h-[160px] lg:h-[168px] bg-white" />}>
            <HeaderInner />
        </Suspense>
    );
};

export default Header;
