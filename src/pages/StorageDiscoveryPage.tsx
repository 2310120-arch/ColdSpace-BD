import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, LayoutGrid, List, Map as MapIcon, Search, X } from 'lucide-react';
import { CATEGORY_LABELS, getFacilityCapacitySummary } from '../lib/pricing';
import { useColdSpaceStore } from '../lib/useColdSpaceStore';
import { ProductCategory } from '../types/coldspace';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { BangladeshMap } from '../components/ui/BangladeshMap';
import { FacilityCard } from '../components/ui/FacilityCard';
import { Button, EmptyState, SkeletonBlock } from '../components/ui/Primitives';

const ITEMS_PER_PAGE = 6;

export const StorageDiscoveryPage: React.FC = () => {
  const { facilities } = useColdSpaceStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [district, setDistrict] = useState(searchParams.get('district') || '');
  const [division, setDivision] = useState(searchParams.get('division') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [tempBand, setTempBand] = useState(searchParams.get('temp') || '');
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('maxPrice')) || 750);
  const [minCapacity, setMinCapacity] = useState(Number(searchParams.get('minCapacity')) || 0);
  const [onlyAvailable, setOnlyAvailable] = useState(searchParams.get('available') === 'true');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'recommended');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMap, setShowMap] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [loadingBrief, setLoadingBrief] = useState(false);

  // Sync filters to URL
  useEffect(() => {
    const next = new URLSearchParams();
    if (query) next.set('q', query);
    if (district) next.set('district', district);
    if (division) next.set('division', division);
    if (category) next.set('category', category);
    if (tempBand) next.set('temp', tempBand);
    if (maxPrice < 750) next.set('maxPrice', String(maxPrice));
    if (minCapacity > 0) next.set('minCapacity', String(minCapacity));
    if (onlyAvailable) next.set('available', 'true');
    if (sortBy !== 'recommended') next.set('sort', sortBy);
    setSearchParams(next, { replace: true });
  }, [query, district, division, category, tempBand, maxPrice, minCapacity, onlyAvailable, sortBy, setSearchParams]);

  const districts = useMemo(() => Array.from(new Set(facilities.map((f) => f.district))), [facilities]);
  const divisions = useMemo(() => Array.from(new Set(facilities.map((f) => f.division))), [facilities]);

  const filtered = useMemo(() => {
    return facilities
      .filter((fac) => {
        const summary = getFacilityCapacitySummary(fac);
        if (query) {
          const needle = query.toLowerCase();
          const match =
            fac.name.toLowerCase().includes(needle) ||
            fac.district.toLowerCase().includes(needle) ||
            fac.description.toLowerCase().includes(needle);
          if (!match) return false;
        }
        if (district && fac.district !== district) return false;
        if (division && fac.division !== division) return false;
        if (category && !fac.units.some((u) => u.category === category)) return false;
        if (tempBand === 'frozen' && summary.minTemp > -10) return false;
        if (tempBand === 'chilled' && !fac.units.some((u) => u.tempMin >= 0 && u.tempMax <= 10)) return false;
        if (tempBand === 'cool' && !fac.units.some((u) => u.tempMax > 8)) return false;
        if (summary.minPrice > maxPrice) return false;
        if (summary.available < minCapacity) return false;
        if (onlyAvailable && summary.available <= 0) return false;
        return true;
      })
      .sort((a, b) => {
        const sa = getFacilityCapacitySummary(a);
        const sb = getFacilityCapacitySummary(b);
        if (sortBy === 'price_asc') return sa.minPrice - sb.minPrice;
        if (sortBy === 'price_desc') return sb.minPrice - sa.minPrice;
        if (sortBy === 'capacity_desc') return sb.available - sa.available;
        return 0;
      });
  }, [facilities, query, district, division, category, tempBand, maxPrice, minCapacity, onlyAvailable, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const clearFilters = () => {
    setQuery('');
    setDistrict('');
    setDivision('');
    setCategory('');
    setTempBand('');
    setMaxPrice(750);
    setMinCapacity(0);
    setOnlyAvailable(false);
    setSortBy('recommended');
    setPage(1);
    setLoadingBrief(true);
    setTimeout(() => setLoadingBrief(false), 180);
  };

  const activeChips: Array<{ label: string; onClear: () => void }> = [];
  if (query) activeChips.push({ label: `Search: ${query}`, onClear: () => setQuery('') });
  if (district) activeChips.push({ label: `District: ${district}`, onClear: () => setDistrict('') });
  if (division) activeChips.push({ label: `Division: ${division}`, onClear: () => setDivision('') });
  if (category)
    activeChips.push({
      label: `Category: ${CATEGORY_LABELS[category as ProductCategory] || category}`,
      onClear: () => setCategory(''),
    });
  if (tempBand) activeChips.push({ label: `Temp: ${tempBand}`, onClear: () => setTempBand('') });
  if (maxPrice < 750) activeChips.push({ label: `Max ৳${maxPrice}/MT`, onClear: () => setMaxPrice(750) });
  if (minCapacity > 0) activeChips.push({ label: `Min ${minCapacity} MT`, onClear: () => setMinCapacity(0) });
  if (onlyAvailable) activeChips.push({ label: 'Available only', onClear: () => setOnlyAvailable(false) });

  const renderFilterControls = () => (
    <div className="space-y-5">
      <div>
        <label htmlFor="filter-q" className="block text-xs font-semibold text-[#142B45] mb-1.5">
          Keyword Search
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3.5" />
          <input
            id="filter-q"
            type="text"
            placeholder="Facility name or city..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 text-sm text-[#1E293B]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <div>
          <label htmlFor="filter-division" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            Division
          </label>
          <select
            id="filter-division"
            value={division}
            onChange={(e) => {
              setDivision(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm"
          >
            <option value="">All Divisions</option>
            {divisions.map((div) => (
              <option key={div} value={div}>
                {div}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-district" className="block text-xs font-semibold text-[#142B45] mb-1.5">
            District
          </label>
          <select
            id="filter-district"
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm"
          >
            <option value="">All Districts</option>
            {districts.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="filter-category" className="block text-xs font-semibold text-[#142B45] mb-1.5">
          Product Category
        </label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm"
        >
          <option value="">All Categories</option>
          {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="block text-xs font-semibold text-[#142B45] mb-2">Temperature Regime</span>
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F1F5F9] rounded-lg">
          {[
            { id: '', label: 'Any' },
            { id: 'frozen', label: 'Frozen (-18°C)' },
            { id: 'chilled', label: 'Chilled (0–8°C)' },
            { id: 'cool', label: 'Cool (8–14°C)' },
          ].map((opt) => (
            <button
              key={opt.id || 'any'}
              type="button"
              onClick={() => {
                setTempBand(opt.id);
                setPage(1);
              }}
              className={`px-2.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                tempBand === opt.id ? 'bg-white text-[#142B45] shadow-sm' : 'text-[#64748B] hover:text-[#142B45]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <label htmlFor="filter-price" className="font-semibold text-[#142B45]">
            Max Daily Rate
          </label>
          <span className="font-mono font-semibold text-[#0284C7] tabular-nums">৳{maxPrice}/MT</span>
        </div>
        <input
          id="filter-price"
          type="range"
          min={250}
          max={750}
          step={10}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          className="w-full accent-[#142B45]"
        />
      </div>

      <div>
        <div className="flex items-center justify-between text-xs mb-1.5">
          <label htmlFor="filter-cap" className="font-semibold text-[#142B45]">
            Minimum Available Capacity
          </label>
          <span className="font-mono font-semibold text-[#0F766E] tabular-nums">{minCapacity} MT</span>
        </div>
        <input
          id="filter-cap"
          type="range"
          min={0}
          max={150}
          step={5}
          value={minCapacity}
          onChange={(e) => {
            setMinCapacity(Number(e.target.value));
            setPage(1);
          }}
          className="w-full accent-[#0F766E]"
        />
      </div>

      <label className="flex items-center gap-2.5 text-sm text-[#1E293B] cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={onlyAvailable}
          onChange={(e) => {
            setOnlyAvailable(e.target.checked);
            setPage(1);
          }}
          className="w-4 h-4 rounded border-[#CBD5E1] accent-[#142B45]"
        />
        <span>Hide facilities with 0 MT available</span>
      </label>

      {activeChips.length > 0 && (
        <Button type="button" variant="ghost" size="sm" onClick={clearFilters} className="w-full">
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FB]">
      <Navbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0284C7]">
              Storage Discovery
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142B45] mt-1">
              Find Cold Storage Across Bangladesh
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              All facilities shown are clearly labeled demo listings with simulated live capacity.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant={showMap ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setShowMap((v) => !v)}
            >
              <MapIcon className="w-4 h-4" />
              {showMap ? 'Hide Map' : 'Regional Map'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden"
            >
              <Filter className="w-4 h-4" />
              Filters {activeChips.length > 0 ? `(${activeChips.length})` : ''}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8 items-start">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-card sticky top-20">
            <h2 className="font-display text-base font-bold text-[#142B45] mb-4">Filter Facilities</h2>
            {renderFilterControls()}
          </aside>

          {/* Main Results Column */}
          <div className="lg:col-span-9 space-y-5">
            {showMap && (
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-card">
                <BangladeshMap
                  facilities={filtered.length > 0 ? filtered : facilities}
                  selectedFacilityId={
                    district ? facilities.find((f) => f.district === district)?.id : undefined
                  }
                  onSelectFacility={(fac) => {
                    setDistrict(fac.district === district ? '' : fac.district);
                    setPage(1);
                  }}
                  heightClass="h-72"
                />
              </div>
            )}

            {/* Toolbar */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-medium text-[#1E293B] tabular-nums">
                Showing <span className="font-bold text-[#142B45]">{filtered.length}</span> demo{' '}
                {filtered.length === 1 ? 'facility' : 'facilities'}
              </div>

              <div className="flex items-center gap-3">
                <select
                  aria-label="Sort facilities"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-9 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-medium text-[#1E293B]"
                >
                  <option value="recommended">Sort: Recommended</option>
                  <option value="price_asc">Rate: Low to High</option>
                  <option value="price_desc">Rate: High to Low</option>
                  <option value="capacity_desc">Most Capacity Available</option>
                </select>

                <div className="inline-flex items-center p-0.5 bg-[#F1F5F9] rounded-lg border border-[#E2E8F0]">
                  <button
                    type="button"
                    aria-label="Grid view"
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded-md cursor-pointer ${
                      viewMode === 'grid' ? 'bg-white text-[#142B45] shadow-sm' : 'text-[#64748B]'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="List view"
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-md cursor-pointer ${
                      viewMode === 'list' ? 'bg-white text-[#142B45] shadow-sm' : 'text-[#64748B]'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.onClear}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-xs font-medium text-[#142B45] hover:border-[#0284C7] cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3.5 h-3.5 text-[#64748B]" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-[#0284C7] hover:underline px-2 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Listings */}
            {loadingBrief ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SkeletonBlock className="h-80 rounded-2xl" />
                <SkeletonBlock className="h-80 rounded-2xl" />
              </div>
            ) : paginated.length === 0 ? (
              <EmptyState
                title="No matching cold-storage facilities"
                description="Try widening your district, temperature band, or minimum available capacity filters."
                actionLabel="Clear filters"
                onAction={clearFilters}
              />
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
                    : 'flex flex-col gap-5'
                }
              >
                {paginated.map((fac) => (
                  <FacilityCard key={fac.id} facility={fac} layout={viewMode} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="text-xs font-medium text-[#475569] px-3 tabular-nums">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Sheet Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filter facilities">
          <div className="fixed inset-0 bg-[#142B45]/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="fixed inset-x-0 bottom-0 max-h-[85vh] bg-white rounded-t-2xl p-6 overflow-y-auto shadow-elevated">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E2E8F0]">
              <h2 className="font-display text-lg font-bold text-[#142B45]">Filter Facilities</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#E2E8F0]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFilterControls()}
            <div className="mt-6 pt-4 border-t border-[#E2E8F0]">
              <Button
                type="button"
                variant="primary"
                size="lg"
                className="w-full"
                onClick={() => setMobileFiltersOpen(false)}
              >
                Show {filtered.length} Results
              </Button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};
