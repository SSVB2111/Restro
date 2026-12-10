import React, { useCallback, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, ChefHat, Check,
  ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardList, ExternalLink,
  Eye, Fish, Flower2, Grid2X2, ImagePlus, Leaf, LockKeyhole, LogOut, Menu as MenuIcon,
  Minus, Pencil, Plus, Search, Settings2, ShieldCheck, Sparkles, Trash2, Upload,
  Utensils, X, CakeSlice, LayoutDashboard, Globe, QrCode, Palette, Save, Camera,
  PanelTop, CircleCheck, AlertCircle, Sprout, Smartphone, Monitor, Tags, RotateCcw
} from 'lucide-react';
import { api, money, makeId } from './api';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80';
const themes = [
  { id: 'botanical', name: 'Fresh Botanical', note: 'Leafy green · lively · welcoming', preview: 'theme-swatch botanical' },
  { id: 'cream', name: 'Elegant Minimal', note: 'Warm cream · calm · editorial', preview: 'theme-swatch cream' },
  { id: 'dark', name: 'Dark Luxury', note: 'Deep charcoal · gold · intimate', preview: 'theme-swatch dark' }
];

function App() {
  const isAdminRoute = window.location.pathname.startsWith('/admin');
  return isAdminRoute ? <AdminApp /> : <MenuPage />;
}

function MenuPage() {
  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    api('/api/menu').then(setMenu).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => [...(menu?.categories || [])].sort((a, b) => a.sortOrder - b.sortOrder), [menu]);
  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return (menu?.items || []).filter((item) => {
      const categoryMatch = activeCategory === 'all' || item.categoryId === activeCategory;
      const searchMatch = !normalized || `${item.name} ${item.description} ${(item.tags || []).join(' ')}`.toLowerCase().includes(normalized);
      return categoryMatch && searchMatch;
    });
  }, [menu, activeCategory, query]);

  const jumpTo = (id) => {
    setActiveCategory(id);
    setMobileMenuOpen(false);
    if (id === 'all') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) return <div className="loading-screen"><div className="loading-mark"><Leaf size={24} /></div><span>Setting the table…</span></div>;
  if (error || !menu) return <div className="load-error"><CircleHelp size={30} /><h2>Our menu is taking a little break.</h2><p>{error || 'Please refresh the page to try again.'}</p><button className="button button-dark" onClick={() => window.location.reload()}>Refresh menu</button></div>;

  const settings = menu.settings;
  const themeClass = `public-menu theme-${settings.theme || 'botanical'}`;

  return (
    <div className={themeClass}>
      <header className="site-header">
        <button className="icon-button mobile-only" aria-label="Open menu" onClick={() => setMobileMenuOpen((v) => !v)}><MenuIcon size={22} /></button>
        <a className="wordmark" href="/" aria-label={`${settings.brandName} home`}><span className="wordmark-leaf"><Sprout size={18} /></span>{settings.brandName}</a>
        <nav className="desktop-nav" aria-label="Menu categories">
          <button className={activeCategory === 'all' ? 'nav-link active' : 'nav-link'} onClick={() => jumpTo('all')}>The menu</button>
          {categories.map((cat) => <button key={cat.id} className="nav-link" onClick={() => jumpTo(cat.id)}>{cat.name}</button>)}
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search menu" onClick={() => setSearchOpen((v) => !v)}><Search size={20} /></button>
          <a className="header-admin-link" href="/admin" title="Admin console"><LockKeyhole size={16} /><span>Admin</span></a>
        </div>
      </header>

      {mobileMenuOpen && <div className="mobile-menu-panel">
        <button onClick={() => jumpTo('all')}>All dishes</button>
        {categories.map((cat) => <button key={cat.id} onClick={() => jumpTo(cat.id)}>{cat.name}</button>)}
        <a href="/admin">Admin console <ArrowUpRight size={15} /></a>
      </div>}

      <main>
        <section className="hero-shell">
          <div className="hero-cover" style={{ backgroundImage: `linear-gradient(90deg, rgba(18,37,18,.74), rgba(18,37,18,.08) 74%), url("${settings.coverImage || DEFAULT_IMAGE}")` }}>
            <div className="hero-copy">
              <span className="eyebrow">{settings.motto}</span>
              <h1>{settings.heroTitle || 'REFINED BITES.\nFRESH PALETTES.'}</h1>
              <p>{settings.heroSubtitle || 'A little something wonderful, made fresh for you.'}</p>
              <button className="hero-cta" onClick={() => jumpTo('all')}>Explore the menu <ArrowRight size={16} /></button>
            </div>
            <div className="hero-stamp"><Leaf size={15} /><span>Made with care<br />served with joy</span></div>
          </div>
          <div className="hero-caption"><span><Sparkles size={14} /> Carefully chosen. Beautifully prepared.</span><span>Scroll, explore, savour.</span></div>
        </section>

        <section className="browse-bar" aria-label="Browse categories">
          <div className="category-scroller">
            <button className={`category-pill ${activeCategory === 'all' ? 'selected' : ''}`} onClick={() => jumpTo('all')}><Grid2X2 size={16} />All</button>
            {categories.map((cat, index) => <button key={cat.id} className={`category-pill ${activeCategory === cat.id ? 'selected' : ''}`} onClick={() => jumpTo(cat.id)}>{categoryIcon(cat.icon, index)}{cat.name}</button>)}
          </div>
          <div className="browse-tools">
            <span className="browse-count">{visibleItems.length} items</span>
            <button className={`search-toggle ${searchOpen ? 'is-open' : ''}`} onClick={() => setSearchOpen((v) => !v)}><Search size={16} /><span>Search menu</span></button>
          </div>
        </section>
        {searchOpen && <div className="search-panel"><Search size={18} /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a dish, ingredient or flavour…" /><button onClick={() => { setQuery(''); setSearchOpen(false); }} aria-label="Close search"><X size={18} /></button></div>}

        {query.trim() ? <section className="search-results-section">
          <div className="section-heading"><div><span className="section-kicker">Your search</span><h2>Good things, found.</h2><p>Showing dishes matching “{query}”.</p></div><button className="text-link" onClick={() => { setQuery(''); setActiveCategory('all'); }}>Clear search <X size={15} /></button></div>
          {visibleItems.length ? <div className="result-grid">{visibleItems.map((item) => <FoodCard key={item.id} item={item} onClick={() => setSelectedItem(item)} />)}</div> : <EmptyState />}
        </section> : <div className="menu-sections">
          {categories.map((cat, index) => {
            const items = (menu.items || []).filter((item) => item.categoryId === cat.id);
            if (!items.length) return null;
            return <MenuSection key={cat.id} category={cat} items={items} index={index} onSelect={setSelectedItem} />;
          })}
        </div>}
      </main>

      <footer className="site-footer">
        <div className="footer-brand"><a className="footer-wordmark" href="/">{settings.brandName}</a><p>{settings.motto}</p><span>{settings.footerNote}</span></div>
        <div className="footer-column"><span className="footer-label">Explore</span><button onClick={() => jumpTo('all')}>Full menu</button>{categories.map((cat) => <button key={cat.id} onClick={() => jumpTo(cat.id)}>{cat.name}</button>)}</div>
        <div className="footer-column"><span className="footer-label">A little note</span><p>Every dish has a story.<br />Take your time finding yours.</p><span className="footer-note">Menu for viewing only · No online ordering</span></div>
        <div className="footer-signoff"><Leaf size={22} /><span>Good food.<br />Good mood.</span></div>
      </footer>

      {selectedItem && <FoodDetail item={selectedItem} category={categories.find((cat) => cat.id === selectedItem.categoryId)} onClose={() => setSelectedItem(null)} />}
      <div className="mobile-bottom-note"><Leaf size={14} /> {settings.brandName} <span>·</span> {settings.motto}</div>
    </div>
  );
}

function categoryIcon(icon, index = 0) {
  const common = { size: 16, strokeWidth: 1.7 };
  if (icon === 'fish') return <Fish {...common} />;
  if (icon === 'cake') return <CakeSlice {...common} />;
  if (icon === 'utensils') return <Utensils {...common} />;
  if (icon === 'flower') return <Flower2 {...common} />;
  if (icon === 'sparkles') return <Sparkles {...common} />;
  return [<Utensils {...common} />, <CakeSlice {...common} />, <Fish {...common} />][index % 3];
}

function MenuSection({ category, items, index, onSelect }) {
  const trackId = `track-${category.id}`;
  const scroll = (direction) => {
    const el = document.getElementById(trackId);
    if (el) el.scrollBy({ left: direction * Math.min(420, el.clientWidth * 0.75), behavior: 'smooth' });
  };
  return (
    <section className={`menu-section section-${index % 3}`} id={`section-${category.id}`}>
      <div className="section-heading">
        <div className="section-title-cluster"><div className="section-icon">{categoryIcon(category.icon, index)}</div><div><span className="section-kicker">{index === 0 ? 'A good place to begin' : index === 1 ? 'A little indulgence' : 'From land & sea'}</span><h2>{category.name}</h2><p>{category.subtitle}</p></div></div>
        <div className="section-controls"><span>{items.length} dishes</span><button aria-label={`Scroll ${category.name} left`} onClick={() => scroll(-1)}><ChevronLeft size={18} /></button><button aria-label={`Scroll ${category.name} right`} onClick={() => scroll(1)}><ChevronRight size={18} /></button></div>
      </div>
      <div className="food-rail" id={trackId}>
        {items.map((item, itemIndex) => <FoodCard key={item.id} item={item} index={itemIndex} onClick={() => onSelect(item)} />)}
      </div>
    </section>
  );
}

function FoodCard({ item, index = 0, onClick }) {
  return (
    <button className="food-card" onClick={onClick} aria-label={`View details for ${item.name}`}>
      <div className="food-image-wrap"><img src={item.image || DEFAULT_IMAGE} alt={item.name} loading="lazy" onError={(e) => { e.currentTarget.src = DEFAULT_IMAGE; }} /><span className="food-image-index">{String(index + 1).padStart(2, '0')}</span><span className="view-dish"><Eye size={14} /> View</span></div>
      <div className="food-card-copy"><div className="food-card-text"><h3>{item.name}</h3><p>{money(item.price)}</p></div><span className="food-card-arrow"><ArrowUpRight size={16} /></span></div>
    </button>
  );
}

function FoodDetail({ item, category, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);
  return (
    <div className="detail-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <article className="detail-modal">
        <button className="detail-close" onClick={onClose} aria-label="Close item details"><X size={19} /></button>
        <div className="detail-image"><img src={item.image || DEFAULT_IMAGE} alt={item.name} onError={(e) => { e.currentTarget.src = DEFAULT_IMAGE; }} /><span className="detail-image-label">{category?.name || 'From our menu'}</span></div>
        <div className="detail-copy"><span className="section-kicker">A closer look</span><h2>{item.name}</h2><div className="detail-price">{money(item.price)}</div><p>{item.description || 'Thoughtfully prepared with fresh ingredients.'}</p>{(item.tags || []).length > 0 && <div className="detail-tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}<div className="detail-footer"><Leaf size={18} /><span>Made with care. Served with joy.</span></div></div>
      </article>
    </div>
  );
}

function EmptyState() { return <div className="empty-state"><Search size={24} /><h3>No dishes found</h3><p>Try a different name or ingredient.</p></div>; }

function AdminApp() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState(null);
  const [page, setPage] = useState('overview');
  const [toast, setToast] = useState(null);
  const [itemEditor, setItemEditor] = useState(null);
  const [categoryEditor, setCategoryEditor] = useState(null);
  const [qrData, setQrData] = useState('');
  const [qrError, setQrError] = useState('');

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3500);
  };

  const loadAdminData = useCallback(async () => {
    const result = await api('/api/admin/menu');
    setData(result);
  }, []);

  useEffect(() => {
    api('/api/admin/me').then(async () => { setAuthenticated(true); await loadAdminData(); }).catch(() => setAuthenticated(false)).finally(() => setAuthChecked(true));
  }, [loadAdminData]);

  useEffect(() => {
    if (page !== 'qr' || !data) return;
    const target = data.settings.publicUrl?.trim() || window.location.origin;
    QRCode.toDataURL(target, { width: 360, margin: 2, errorCorrectionLevel: 'H', color: { dark: '#17351f', light: '#ffffff' } })
      .then((url) => { setQrData(url); setQrError(''); })
      .catch((error) => setQrError(error.message));
  }, [page, data?.settings?.publicUrl, data]);

  const login = async (e) => {
    e.preventDefault(); setBusy(true); setLoginError('');
    try {
      await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      setAuthenticated(true); setPassword(''); await loadAdminData();
    } catch (error) { setLoginError(error.message); }
    finally { setBusy(false); }
  };

  const signOut = async () => {
    try { await api('/api/admin/logout', { method: 'POST' }); } catch { /* session may already have expired */ }
    setAuthenticated(false); setData(null); window.location.href = '/';
  };

  const saveAll = async (nextData, message = 'Your changes are saved.') => {
    setBusy(true);
    try {
      const result = await api('/api/admin/menu', { method: 'PUT', body: JSON.stringify(nextData) });
      setData(result.menu); notify(message); return true;
    } catch (error) { notify(error.message, 'error'); return false; }
    finally { setBusy(false); }
  };

  const uploadImage = async (file) => {
    if (!file) return null;
    const form = new FormData(); form.append('image', file);
    const result = await api('/api/admin/upload', { method: 'POST', body: form });
    return result.url;
  };

  if (!authChecked) return <div className="loading-screen admin-loading"><div className="loading-mark"><Leaf size={24} /></div><span>Opening the studio…</span></div>;
  if (!authenticated) return <AdminLogin username={username} setUsername={setUsername} password={password} setPassword={setPassword} onSubmit={login} error={loginError} busy={busy} />;
  if (!data) return <div className="loading-screen admin-loading"><div className="loading-mark"><Leaf size={24} /></div><span>Loading your menu…</span></div>;

  const nav = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, group: 'Workspace' },
    { id: 'items', label: 'Menu items', icon: ClipboardList, group: 'Workspace' },
    { id: 'categories', label: 'Categories', icon: Tags, group: 'Workspace' },
    { id: 'appearance', label: 'Appearance', icon: Palette, group: 'Storefront' },
    { id: 'qr', label: 'QR & domain', icon: QrCode, group: 'Storefront' }
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/"><span className="admin-brand-symbol"><Sprout size={20} /></span><span><strong>{data.settings.brandName}</strong><small>MENU STUDIO</small></span></a>
        <div className="sidebar-status"><span className="status-dot" /> Your menu is live <ExternalLink size={13} /></div>
        {['Workspace', 'Storefront'].map((group) => <div className="nav-group" key={group}><span className="nav-group-label">{group}</span>{nav.filter((n) => n.group === group).map((item) => { const Icon = item.icon; return <button key={item.id} className={`admin-nav-item ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)}><Icon size={18} /><span>{item.label}</span>{page === item.id && <span className="nav-active-dot" />}</button>; })}</div>)}
        <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><CircleHelp size={17} /></span><strong>Need a hand?</strong><p>Keep your menu fresh with a few simple edits.</p><span className="help-card-note">Saved changes appear on the public menu right away.</span></div><button className="admin-nav-item" onClick={signOut}><LogOut size={18} /><span>Sign out</span></button></div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar"><div className="admin-breadcrumb"><span>Menu Studio</span><ChevronRight size={15} /><strong>{nav.find((n) => n.id === page)?.label || 'Overview'}</strong></div><div className="admin-top-actions"><a href="/" target="_blank" rel="noreferrer" className="preview-link"><Eye size={16} /> Preview menu <ArrowUpRight size={13} /></a><span className="admin-avatar">{(username || 'A').slice(0, 1).toUpperCase()}</span></div></header>
        <main className="admin-content">
          {page === 'overview' && <OverviewPage data={data} setPage={setPage} />}
          {page === 'items' && <ItemsPage data={data} setData={setData} setItemEditor={setItemEditor} saveAll={saveAll} />}
          {page === 'categories' && <CategoriesPage data={data} setCategoryEditor={setCategoryEditor} saveAll={saveAll} />}
          {page === 'appearance' && <AppearancePage data={data} saveAll={saveAll} uploadImage={uploadImage} busy={busy} />}
          {page === 'qr' && <QrPage data={data} setData={setData} saveAll={saveAll} qrData={qrData} qrError={qrError} />}
        </main>
        <footer className="admin-footer"><span>© {new Date().getFullYear()} {data.settings.brandName} Menu Studio</span><span><ShieldCheck size={14} /> Changes publish to your menu when saved.</span></footer>
      </div>

      {itemEditor && <ItemEditor item={itemEditor.item} categories={data.categories} onClose={() => setItemEditor(null)} onSave={async (item) => {
        const existing = data.items.findIndex((i) => i.id === item.id);
        const items = [...data.items];
        if (existing >= 0) items[existing] = item; else items.push(item);
        const ok = await saveAll({ ...data, items }, existing >= 0 ? 'Menu item updated.' : 'New menu item added.');
        if (ok) setItemEditor(null);
      }} uploadImage={uploadImage} />}
      {categoryEditor && <CategoryEditor category={categoryEditor.category} categories={data.categories} items={data.items} onClose={() => setCategoryEditor(null)} onSave={async (categories, items) => { const ok = await saveAll({ ...data, categories, items }, 'Category changes saved.'); if (ok) setCategoryEditor(null); }} />}
      {toast && <div className={`toast ${toast.type}`}><span>{toast.type === 'success' ? <CircleCheck size={18} /> : <AlertCircle size={18} />}</span>{toast.message}</div>}
    </div>
  );
}

function AdminLogin({ username, setUsername, password, setPassword, onSubmit, error, busy }) {
  return <div className="admin-login-page"><div className="login-art"><div className="login-art-pattern" /><div className="login-art-content"><div className="login-brand"><Sprout size={24} /> Xander's</div><span className="eyebrow">GOOD FOOD. GOOD MOOD.</span><h1>A menu that feels as thoughtful as the food.</h1><p>Manage the details. Keep the experience beautiful.</p><div className="login-art-bottom"><span>MENU STUDIO</span><span>01 — 03</span></div></div></div><div className="login-panel"><div className="login-panel-top"><a href="/" className="back-to-menu"><ArrowLeft size={16} /> Back to menu</a><span className="login-secure"><ShieldCheck size={15} /> Secure admin access</span></div><form className="login-form" onSubmit={onSubmit}><span className="section-kicker">Welcome back</span><h2>Sign in to your studio.</h2><p>Use your admin credentials to manage the restaurant menu.</p><label>Username<input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="Your username" /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Your password" /></label>{error && <div className="form-error"><AlertCircle size={15} />{error}</div>}<button className="button button-dark login-submit" disabled={busy}>{busy ? 'Signing in…' : 'Enter menu studio'} <ArrowRight size={16} /></button><span className="login-footnote"><LockKeyhole size={13} /> Your menu, your control.</span></form><div className="login-panel-bottom">Xander's · Menu management</div></div></div>;
}

function OverviewPage({ data, setPage }) {
  const available = data.items.filter((item) => item.available !== false).length;
  return <>
    <div className="page-intro"><div><span className="section-kicker">Your restaurant, at a glance</span><h1>Good evening, admin.</h1><p>Here's what's happening with your digital menu.</p></div><button className="button button-dark" onClick={() => setPage('items')}><Plus size={16} /> Add a menu item</button></div>
    <div className="overview-hero"><div><span className="overview-chip"><span className="status-dot" /> LIVE STOREFRONT</span><h2>Your menu is ready<br />to be explored.</h2><p>Every update you save here is reflected on your public menu.</p><button className="overview-hero-link" onClick={() => window.open('/', '_blank')}>View public menu <ArrowUpRight size={15} /></button></div><div className="overview-hero-art"><div className="hero-art-plate"><img src={data.settings.coverImage || DEFAULT_IMAGE} alt="Menu cover" /></div><span className="hero-art-caption">FRESHLY<br />CURATED</span></div></div>
    <div className="stat-grid"><StatCard label="Menu items" value={data.items.length} caption="Across all categories" icon={Utensils} /><StatCard label="Categories" value={data.categories.length} caption="Sections in your menu" icon={Grid2X2} /><StatCard label="Visible dishes" value={available} caption="Currently shown to guests" icon={Eye} /><StatCard label="Menu theme" value={themes.find((t) => t.id === data.settings.theme)?.name || 'Botanical'} caption="Your current look & feel" icon={Palette} compact /></div>
    <div className="overview-bottom-grid"><section className="admin-panel"><div className="panel-heading"><div><span className="section-kicker">Quick actions</span><h3>Keep things up to date</h3></div></div><div className="quick-action-list"><button onClick={() => setPage('items')}><span className="quick-action-icon"><Pencil size={17} /></span><span><strong>Edit your dishes</strong><small>Names, descriptions, prices and photos</small></span><ArrowUpRight size={16} /></button><button onClick={() => setPage('appearance')}><span className="quick-action-icon"><ImagePlus size={17} /></span><span><strong>Refresh the look</strong><small>Change the cover image and visual theme</small></span><ArrowUpRight size={16} /></button><button onClick={() => setPage('qr')}><span className="quick-action-icon"><QrCode size={17} /></span><span><strong>Update your QR code</strong><small>Connect the menu to your public URL</small></span><ArrowUpRight size={16} /></button></div></section><section className="admin-panel"><div className="panel-heading"><div><span className="section-kicker">Menu structure</span><h3>Your categories</h3></div><button className="text-link" onClick={() => setPage('categories')}>Manage <ArrowUpRight size={14} /></button></div><div className="category-summary-list">{data.categories.map((cat) => <div key={cat.id}><span className="category-summary-icon">{categoryIcon(cat.icon)}</span><span><strong>{cat.name}</strong><small>{cat.subtitle}</small></span><b>{data.items.filter((item) => item.categoryId === cat.id).length}</b></div>)}</div></section></div>
  </>;
}

function StatCard({ label, value, caption, icon: Icon, compact }) {
  return <div className="stat-card"><div className="stat-card-top"><span>{label}</span><span className="stat-icon"><Icon size={17} /></span></div><strong className={compact ? 'stat-value stat-compact' : 'stat-value'}>{value}</strong><small>{caption}</small></div>;
}

function ItemsPage({ data, setData, setItemEditor, saveAll }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const filtered = data.items.filter((item) => (filter === 'all' || item.categoryId === filter) && `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase()));
  const removeItem = async (item) => {
    if (!window.confirm(`Delete “${item.name}” from the menu? This cannot be undone.`)) return;
    const next = { ...data, items: data.items.filter((i) => i.id !== item.id) };
    await saveAll(next, 'Menu item deleted.');
  };
  const toggleAvailable = async (item) => {
    const items = data.items.map((i) => i.id === item.id ? { ...i, available: i.available === false } : i);
    await saveAll({ ...data, items }, item.available === false ? 'Dish is visible again.' : 'Dish hidden from the public menu.');
  };
  return <>
    <div className="page-intro"><div><span className="section-kicker">The heart of your menu</span><h1>Menu items</h1><p>Add new favourites, refine the details or refresh a dish photo.</p></div><button className="button button-dark" onClick={() => setItemEditor({ item: null })}><Plus size={16} /> Add new item</button></div>
    <div className="items-toolbar"><div className="admin-search"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search menu items…" /></div><div className="filter-select-wrap"><Tags size={15} /><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All categories</option>{data.categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}</select><ChevronDown size={15} /></div><span className="toolbar-count">{filtered.length} items</span></div>
    <div className="admin-items-list">{filtered.map((item) => <div className={`admin-item-row ${item.available === false ? 'is-hidden' : ''}`} key={item.id}><img src={item.image || DEFAULT_IMAGE} alt={item.name} onError={(e) => { e.currentTarget.src = DEFAULT_IMAGE; }} /><div className="admin-item-info"><strong>{item.name}</strong><span>{data.categories.find((c) => c.id === item.categoryId)?.name || 'Uncategorised'} · {money(item.price)}</span><small>{item.description}</small></div><span className={`visibility-pill ${item.available === false ? 'hidden' : ''}`}><span />{item.available === false ? 'Hidden' : 'Visible'}</span><div className="item-row-actions"><button title="Edit item" onClick={() => setItemEditor({ item })}><Pencil size={16} /></button><button title={item.available === false ? 'Show item' : 'Hide item'} onClick={() => toggleAvailable(item)}><Eye size={16} /></button><button title="Delete item" className="danger-icon" onClick={() => removeItem(item)}><Trash2 size={16} /></button></div></div>)}{!filtered.length && <div className="admin-empty"><Search size={24} /><strong>No menu items found</strong><span>Try another search or category.</span></div>}</div>
  </>;
}

function ItemEditor({ item, categories, onClose, onSave, uploadImage }) {
  const [form, setForm] = useState(item ? { ...item, tagsText: (item.tags || []).join(', ') } : { id: makeId('dish'), name: '', description: '', price: '', categoryId: categories[0]?.id || '', image: '', tagsText: '', available: true, sortOrder: 99 });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const update = (key, value) => setForm((old) => ({ ...old, [key]: value }));
  const onFile = async (file) => {
    if (!file) return;
    setUploading(true); setError('');
    try { const url = await uploadImage(file); update('image', url); }
    catch (e) { setError(e.message); }
    finally { setUploading(false); }
  };
  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (!form.name.trim() || !form.categoryId || Number(form.price) < 0 || form.price === '') { setError('Add a dish name, category and valid price.'); return; }
    setSaving(true);
    try { await onSave({ ...form, name: form.name.trim(), price: Number(form.price), tags: form.tagsText.split(',').map((t) => t.trim()).filter(Boolean) }); }
    catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };
  return <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><form className="editor-modal" onSubmit={submit}><div className="editor-header"><div><span className="section-kicker">{item ? 'Refine a dish' : 'Add to the table'}</span><h2>{item ? 'Edit menu item' : 'New menu item'}</h2></div><button type="button" className="modal-close" onClick={onClose}><X size={19} /></button></div><div className="editor-body"><div className="editor-image-field"><div className="editor-image-preview">{form.image ? <img src={form.image} alt="Dish preview" /> : <div><ImagePlus size={26} /><span>Dish photo</span></div>}</div><div className="editor-image-controls"><strong>Food photograph</strong><p>Use a square or landscape photo for the best result.</p><label className="upload-button"><Upload size={15} />{uploading ? 'Uploading…' : 'Upload image'}<input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} /></label><input className="url-input" value={form.image} onChange={(e) => update('image', e.target.value)} placeholder="Or paste an image URL" /></div></div><div className="form-grid"><label className="form-field full">Dish name<input value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Truffle Mushroom Pasta" required /></label><label className="form-field">Category<select value={form.categoryId} onChange={(e) => update('categoryId', e.target.value)}>{categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}</select></label><label className="form-field">Price (INR)<div className="price-input-wrap"><span>₹</span><input type="number" min="0" step="1" value={form.price} onChange={(e) => update('price', e.target.value)} placeholder="1150" required /></div></label><label className="form-field full">Description<textarea rows="3" value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Tell guests what makes this dish special…" /></label><label className="form-field full">Tags <small>(comma-separated)</small><input value={form.tagsText} onChange={(e) => update('tagsText', e.target.value)} placeholder="Vegetarian, Chef favourite" /></label></div>{error && <div className="form-error"><AlertCircle size={15} />{error}</div>}</div><div className="editor-footer"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-dark" disabled={saving || uploading}>{saving ? 'Saving…' : item ? 'Save changes' : 'Add menu item'} <ArrowRight size={15} /></button></div></form></div>;
}

function CategoriesPage({ data, setCategoryEditor, saveAll }) {
  const create = () => setCategoryEditor({ category: null });
  const remove = async (category) => {
    const itemCount = data.items.filter((i) => i.categoryId === category.id).length;
    if (itemCount) { alert(`Move or delete the ${itemCount} item(s) in this category before deleting it.`); return; }
    if (!window.confirm(`Delete the “${category.name}” category?`)) return;
    await saveAll({ ...data, categories: data.categories.filter((c) => c.id !== category.id) }, 'Category deleted.');
  };
  return <><div className="page-intro"><div><span className="section-kicker">Organise your offerings</span><h1>Categories</h1><p>Group dishes in a way that makes the menu easy to explore.</p></div><button className="button button-dark" onClick={create}><Plus size={16} /> Add category</button></div><div className="category-admin-grid">{data.categories.map((cat, index) => <div className="category-admin-card" key={cat.id}><div className="category-card-top"><span className="category-large-icon">{categoryIcon(cat.icon, index)}</span><span className="category-order">{String(index + 1).padStart(2, '0')}</span></div><h3>{cat.name}</h3><p>{cat.subtitle}</p><div className="category-card-bottom"><span>{data.items.filter((i) => i.categoryId === cat.id).length} menu items</span><div><button onClick={() => setCategoryEditor({ category: cat })}><Pencil size={15} /></button><button className="danger-icon" onClick={() => remove(cat)}><Trash2 size={15} /></button></div></div></div>)}</div><div className="inline-tip"><Sparkles size={17} /><span><strong>Thoughtful menus are easy to scan.</strong> Keep category names short and let the food do the talking.</span></div></>;
}

function CategoryEditor({ category, categories, items, onClose, onSave }) {
  const [name, setName] = useState(category?.name || '');
  const [subtitle, setSubtitle] = useState(category?.subtitle || '');
  const [icon, setIcon] = useState(category?.icon || 'utensils');
  const [error, setError] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('A category name is required.'); return; }
    const id = category?.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || makeId('category');
    if (!category && categories.some((c) => c.id === id)) { setError('A category with that name already exists.'); return; }
    const nextCategory = { id, name: name.trim(), subtitle: subtitle.trim(), icon, sortOrder: category?.sortOrder ?? categories.length + 1 };
    const nextCategories = category ? categories.map((c) => c.id === id ? nextCategory : c) : [...categories, nextCategory];
    onSave(nextCategories, items);
  };
  return <div className="admin-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><form className="editor-modal small-editor" onSubmit={submit}><div className="editor-header"><div><span className="section-kicker">Menu structure</span><h2>{category ? 'Edit category' : 'New category'}</h2></div><button type="button" className="modal-close" onClick={onClose}><X size={19} /></button></div><div className="editor-body"><label className="form-field">Category name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. From the garden" /></label><label className="form-field">Short subtitle<input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="A little note for guests" /></label><label className="form-field">Category icon<select value={icon} onChange={(e) => setIcon(e.target.value)}><option value="utensils">Dining</option><option value="sparkles">Popular</option><option value="cake">Desserts</option><option value="fish">Seafood</option><option value="flower">Fresh / vegetarian</option></select></label>{error && <div className="form-error"><AlertCircle size={15} />{error}</div>}</div><div className="editor-footer"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-dark">Save category <ArrowRight size={15} /></button></div></form></div>;
}

function AppearancePage({ data, saveAll, uploadImage, busy }) {
  const [settings, setSettings] = useState({ ...data.settings });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const update = (key, value) => setSettings((old) => ({ ...old, [key]: value }));
  const uploadCover = async (file) => {
    if (!file) return;
    setUploading(true); setError('');
    try { update('coverImage', await uploadImage(file)); }
    catch (e) { setError(e.message); }
    finally { setUploading(false); }
  };
  const save = async () => { const ok = await saveAll({ ...data, settings }, 'Your storefront appearance is updated.'); if (ok) setError(''); };
  return <><div className="page-intro"><div><span className="section-kicker">First impressions matter</span><h1>Appearance</h1><p>Set the mood before guests discover the menu.</p></div><button className="button button-dark" disabled={busy || uploading} onClick={save}><Save size={16} /> Save appearance</button></div><div className="appearance-layout"><div className="appearance-main"><section className="admin-panel"><div className="panel-heading"><div><span className="section-kicker">Your brand story</span><h3>Hero content</h3><p>These words welcome people to your menu.</p></div></div><div className="form-grid"><label className="form-field">Restaurant name<input value={settings.brandName} onChange={(e) => update('brandName', e.target.value)} /></label><label className="form-field">Motto<input value={settings.motto} onChange={(e) => update('motto', e.target.value)} /></label><label className="form-field full">Hero heading<textarea rows="2" value={settings.heroTitle} onChange={(e) => update('heroTitle', e.target.value)} /></label><label className="form-field full">Supporting line<input value={settings.heroSubtitle || ''} onChange={(e) => update('heroSubtitle', e.target.value)} /></label><label className="form-field full">Footer note<input value={settings.footerNote || ''} onChange={(e) => update('footerNote', e.target.value)} /></label></div></section><section className="admin-panel cover-panel"><div className="panel-heading"><div><span className="section-kicker">The first thing guests see</span><h3>Cover photograph</h3><p>Choose a wide, high-quality image that captures your restaurant.</p></div></div><div className="cover-preview" style={{ backgroundImage: `linear-gradient(90deg, rgba(15,34,19,.56), rgba(15,34,19,.03)), url("${settings.coverImage || DEFAULT_IMAGE}")` }}><div><span>{settings.motto}</span><strong>{settings.heroTitle}</strong></div></div><div className="cover-upload-row"><label className="upload-button"><Upload size={15} />{uploading ? 'Uploading…' : 'Upload a new cover'}<input type="file" accept="image/*" onChange={(e) => uploadCover(e.target.files?.[0])} /></label><input className="url-input cover-url" value={settings.coverImage || ''} onChange={(e) => update('coverImage', e.target.value)} placeholder="Or paste a cover image URL" /></div></section>{error && <div className="form-error"><AlertCircle size={15} />{error}</div>}</div><aside className="appearance-side"><section className="admin-panel theme-panel"><div className="panel-heading"><div><span className="section-kicker">Choose your atmosphere</span><h3>Menu theme</h3><p>Switch the entire public menu between these styles.</p></div></div><div className="theme-options">{themes.map((theme) => <button key={theme.id} className={`theme-option ${settings.theme === theme.id ? 'selected' : ''}`} onClick={() => update('theme', theme.id)}><span className={theme.preview}><i /><i /><i /></span><span className="theme-option-copy"><strong>{theme.name}</strong><small>{theme.note}</small></span><span className="theme-check">{settings.theme === theme.id && <Check size={14} />}</span></button>)}</div><div className="theme-tip"><Palette size={15} /> Theme changes are applied when you save.</div></section><section className="preview-note"><Monitor size={20} /><div><strong>Responsive by design</strong><p>Your menu adapts to phones, tablets and desktop screens automatically.</p></div></section></aside></div></>;
}

function QrPage({ data, setData, saveAll, qrData, qrError }) {
  const [url, setUrl] = useState(data.settings.publicUrl || window.location.origin);
  const [saving, setSaving] = useState(false);
  useEffect(() => setUrl(data.settings.publicUrl || window.location.origin), [data.settings.publicUrl]);
  const saveDomain = async () => {
    let parsed;
    try { parsed = new URL(url); if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error(); }
    catch { alert('Enter a complete URL, including https://'); return; }
    setSaving(true);
    const next = { ...data, settings: { ...data.settings, publicUrl: parsed.toString().replace(/\/$/, '') } };
    await saveAll(next, 'Public URL saved. Your QR code has been regenerated.');
    setSaving(false);
  };
  return <><div className="page-intro"><div><span className="section-kicker">One scan to a beautiful menu</span><h1>QR & domain</h1><p>Set the address guests should open when they scan your restaurant QR.</p></div><a className="button button-quiet" href="/" target="_blank" rel="noreferrer"><Eye size={16} /> View menu</a></div><div className="qr-layout"><section className="admin-panel domain-panel"><div className="panel-heading"><div><span className="section-kicker">Your public address</span><h3>Where should the QR lead?</h3><p>When your domain changes, update it here and save to refresh the QR code.</p></div><span className="domain-icon"><Globe size={21} /></span></div><label className="form-field">Public menu URL<div className="domain-input-wrap"><Globe size={17} /><input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://menu.yourrestaurant.com" /></div></label><div className="domain-hint"><AlertCircle size={15} /><span>Use the complete public URL, including <strong>https://</strong>. This project does not purchase domains or configure DNS.</span></div><button className="button button-dark" onClick={saveDomain} disabled={saving}><RotateCcw size={15} /> {saving ? 'Saving…' : 'Save URL & regenerate QR'}</button><div className="qr-steps"><strong>Before printing your QR</strong><ol><li>Deploy the menu app to a public hosting provider.</li><li>Point your domain to that deployment.</li><li>Paste the final public URL above and regenerate.</li><li>Scan the code with a phone to verify the destination.</li></ol></div></section><section className="admin-panel qr-preview-panel"><div className="panel-heading"><div><span className="section-kicker">Ready to share</span><h3>Your menu QR code</h3><p>Scan with a phone camera to open the menu.</p></div><span className="qr-badge"><QrCode size={17} /></span></div><div className="qr-code-frame">{qrData ? <img src={qrData} alt="QR code for the public menu" /> : <div className="qr-placeholder"><QrCode size={36} />{qrError || 'Preparing your QR…'}</div>}</div><div className="qr-target"><span>QR destination</span><strong>{data.settings.publicUrl || window.location.origin}</strong></div><a className={`button button-dark download-qr ${!qrData ? 'disabled' : ''}`} href={qrData || undefined} download="xanders-menu-qr.png" onClick={(e) => { if (!qrData) e.preventDefault(); }}><Upload size={15} /> Download QR as PNG</a><span className="qr-print-note">High-resolution PNG · Print-ready</span></section></div></>;
}

export default App;
