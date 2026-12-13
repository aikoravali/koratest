import { Plus, Search, SlidersHorizontal, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { KITCHENS, MENU_ITEMS } from '../data/kitchens';
import {
  CuisineCategory,
  DeliveryMode,
  DietaryTag,
  Kitchen,
  MenuItem,
} from '../types/delivery';
import { ResilientImage } from './ResilientImage';

const CATEGORIES: CuisineCategory[] = [
  'All',
  'Wood-Fired Pizza',
  'Ramen & Broth',
  'Artisan Bowls',
  'Smash Burgers',
  'Bakery & Matcha',
  'Shared Feasts',
];

const DIETARY_FILTERS: Array<'All' | DietaryTag> = [
  'All',
  'Vegetarian',
  'Spicy',
  'Gluten-Free',
  'Dairy-Free',
];

type SortOption = 'recommended' | 'fastest' | 'rating' | 'price_asc';

interface KitchenExplorerProps {
  deliveryMode: DeliveryMode;
  etaOffset: number;
  onOpenKitchen: (kitchen: Kitchen) => void;
  onSelectDish: (dish: MenuItem) => void;
  onQuickAddDish: (dish: MenuItem) => void;
}

export function KitchenExplorer({
  deliveryMode,
  etaOffset,
  onOpenKitchen,
  onSelectDish,
  onQuickAddDish,
}: KitchenExplorerProps) {
  const [viewMode, setViewMode] = useState<'kitchens' | 'dishes'>('kitchens');
  const [selectedCategory, setSelectedCategory] =
    useState<CuisineCategory>('All');
  const [dietaryFilter, setDietaryFilter] = useState<'All' | DietaryTag>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');

  const filteredKitchens = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = KITCHENS.filter((k) => {
      if (selectedCategory !== 'All' && k.cuisine !== selectedCategory) {
        return false;
      }
      if (dietaryFilter !== 'All') {
        const hasDietaryItem = MENU_ITEMS.some(
          (item) =>
            item.kitchenId === k.id && item.dietary.includes(dietaryFilter)
        );
        if (!hasDietaryItem) return false;
      }
      if (q) {
        const matchesKitchen =
          k.name.toLowerCase().includes(q) ||
          k.cuisine.toLowerCase().includes(q) ||
          k.tagline.toLowerCase().includes(q) ||
          k.neighborhood.toLowerCase().includes(q);
        const matchesDish = MENU_ITEMS.some(
          (item) =>
            item.kitchenId === k.id &&
            (item.name.toLowerCase().includes(q) ||
              item.description.toLowerCase().includes(q))
        );
        return matchesKitchen || matchesDish;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'fastest') {
      sorted.sort((a, b) => a.etaMin - b.etaMin);
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else if (sortBy === 'price_asc') {
      sorted.sort((a, b) => a.startingPrice - b.startingPrice);
    }
    return sorted;
  }, [selectedCategory, dietaryFilter, searchQuery, sortBy]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = MENU_ITEMS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (dietaryFilter !== 'All' && !item.dietary.includes(dietaryFilter)) {
        return false;
      }
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.kitchenName.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'fastest') {
      sorted.sort((a, b) => a.prepMinutes - b.prepMinutes);
    } else if (sortBy === 'price_asc') {
      sorted.sort((a, b) => a.price - b.price);
    }
    return sorted;
  }, [selectedCategory, dietaryFilter, searchQuery, sortBy]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setDietaryFilter('All');
    setSearchQuery('');
    setSortBy('recommended');
  };

  return (
    <section id="kitchens" className="py-12 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Section Header + View Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
              {viewMode === 'kitchens'
                ? 'Curated Neighborhood Kitchens'
                : 'Complete Daily Menu'}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 mt-1.5">
              {viewMode === 'kitchens'
                ? 'Select any kitchen to explore its full menu, or quick-add its signature dish.'
                : 'Filter every dish across all six partner kitchens by category or dietary preference.'}
            </p>
          </div>

          <div
            id="menu-catalog"
            role="group"
            aria-label="Browse mode"
            className="inline-flex items-center p-1 bg-zinc-200/75 rounded-lg self-start md:self-auto"
          >
            <button
              type="button"
              onClick={() => setViewMode('kitchens')}
              className={`px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'kitchens'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              Featured Kitchens ({KITCHENS.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('dishes')}
              className={`px-4 py-2 min-h-[38px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'dishes'
                  ? 'bg-white text-zinc-900 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              All Dishes ({MENU_ITEMS.length})
            </button>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="space-y-4 mb-8 pb-6 border-b border-zinc-200">
          {/* Category Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400 hover:text-zinc-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search + Dietary + Sort Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={2}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ramen, sourdough, salmon, burger..."
                aria-label="Search kitchens and dishes"
                className="w-full h-10 pl-10 pr-3.5 bg-white border border-zinc-200 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Dietary Segmented Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <span className="text-xs font-medium text-zinc-500 mr-1 whitespace-nowrap">
                  Dietary:
                </span>
                {DIETARY_FILTERS.map((diet) => {
                  const active = dietaryFilter === diet;
                  return (
                    <button
                      key={diet}
                      type="button"
                      onClick={() => setDietaryFilter(diet)}
                      className={`px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-red-700 text-white'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900'
                      }`}
                    >
                      {diet}
                    </button>
                  );
                })}
              </div>

              {/* Sort Dropdown */}
              <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 rounded-lg px-3 h-9 shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-400" />
                <span className="sr-only">Sort results</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-transparent text-xs font-semibold text-zinc-800 focus:outline-none cursor-pointer"
                >
                  <option value="recommended">Recommended</option>
                  <option value="fastest">Fastest Arrival</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price_asc">Price: Low to High</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        {/* Grid Output */}
        {viewMode === 'kitchens' ? (
          filteredKitchens.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center">
              <p className="text-base font-semibold text-zinc-900">
                No kitchens match your active filters
              </p>
              <p className="text-sm text-zinc-500 mt-1 mb-5">
                Try clearing your search query or switching dietary preferences.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredKitchens.map((kitchen) => {
                const signatureDish = MENU_ITEMS.find(
                  (d) => d.id === kitchen.signatureDishId
                );
                const etaMin =
                  deliveryMode === 'pickup' ? 12 : kitchen.etaMin + etaOffset;
                const etaMax =
                  deliveryMode === 'pickup' ? 18 : kitchen.etaMax + etaOffset;

                return (
                  <article
                    key={kitchen.id}
                    className="group bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {/* 4:3 Image Header */}
                    <button
                      type="button"
                      onClick={() => onOpenKitchen(kitchen)}
                      className="relative aspect-[4/3] w-full bg-zinc-100 overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-red-700"
                    >
                      <ResilientImage
                        src={kitchen.image}
                        alt={`${kitchen.name} — ${kitchen.cuisine}`}
                        title={kitchen.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </button>

                    {/* Uniform Card Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        {/* Quiet Unboxed Metadata Line */}
                        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-1.5">
                          <span className="uppercase tracking-wider font-medium truncate">
                            {kitchen.cuisine} · {kitchen.neighborhood}
                          </span>
                          {kitchen.featuredTag && (
                            <span className="text-red-700 font-semibold whitespace-nowrap shrink-0">
                              {kitchen.featuredTag}
                            </span>
                          )}
                        </div>

                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="text-lg font-semibold text-zinc-900 leading-snug">
                            <button
                              type="button"
                              onClick={() => onOpenKitchen(kitchen)}
                              className="text-left hover:text-red-700 transition-colors cursor-pointer"
                            >
                              {kitchen.name}
                            </button>
                          </h3>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-800 tabular-nums shrink-0">
                            <Star
                              className="w-3.5 h-3.5 text-amber-500 fill-amber-500"
                              strokeWidth={1.5}
                            />
                            {kitchen.rating.toFixed(1)}
                            <span className="text-zinc-400 font-normal">
                              ({kitchen.reviewCount})
                            </span>
                          </span>
                        </div>

                        <p className="text-sm text-zinc-600 mt-1.5 line-clamp-2 leading-relaxed">
                          {kitchen.tagline}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-zinc-100 flex items-center justify-between gap-3">
                        <div className="text-xs text-zinc-600 tabular-nums">
                          <span className="font-semibold text-zinc-900">
                            {etaMin}–{etaMax} min
                          </span>
                          <span aria-hidden="true" className="mx-1.5 text-zinc-300">
                            ·
                          </span>
                          <span>
                            {deliveryMode === 'pickup' || kitchen.deliveryFee === 0
                              ? '$0 delivery'
                              : `$${kitchen.deliveryFee.toFixed(2)} fee`}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {signatureDish && (
                            <button
                              type="button"
                              onClick={() => onQuickAddDish(signatureDish)}
                              title={`Quick add ${signatureDish.name}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-semibold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>${signatureDish.price.toFixed(2)}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenKitchen(kitchen)}
                            className="px-3.5 py-1.5 min-h-[36px] text-xs font-semibold text-white bg-zinc-900 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            View Menu
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )
        ) : filteredDishes.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center">
            <p className="text-base font-semibold text-zinc-900">
              No dishes match your active filters
            </p>
            <p className="text-sm text-zinc-500 mt-1 mb-5">
              Try clearing your search query or selecting a different category.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredDishes.map((dish) => (
              <article
                key={dish.id}
                className="group bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onSelectDish(dish)}
                  className="aspect-[4/3] w-full bg-zinc-100 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-red-700"
                >
                  <ResilientImage
                    src={dish.image}
                    alt={dish.name}
                    title={dish.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 mb-1.5">
                      <span className="uppercase tracking-wider font-medium truncate">
                        {dish.kitchenName}
                      </span>
                      {dish.dietary.length > 0 && (
                        <span className="text-zinc-600 font-medium whitespace-nowrap shrink-0">
                          {dish.dietary.join(' · ')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-base font-semibold text-zinc-900 leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectDish(dish)}
                          className="text-left hover:text-red-700 transition-colors cursor-pointer"
                        >
                          {dish.name}
                        </button>
                      </h3>
                      <span className="font-mono text-[15px] font-medium text-zinc-900 tabular-nums shrink-0">
                        ${dish.price.toFixed(2)}
                      </span>
                    </div>

                    <p className="text-sm text-zinc-600 mt-1.5 line-clamp-2 leading-relaxed">
                      {dish.description}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-zinc-100 flex items-center justify-between gap-3">
                    <span className="text-xs text-zinc-500 tabular-nums">
                      {dish.prepMinutes} min prep · {dish.calories} kcal
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectDish(dish)}
                        className="px-3 py-1.5 min-h-[36px] text-xs font-semibold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Customize
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickAddDish(dish)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
