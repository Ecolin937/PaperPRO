import React, { useState, useMemo } from 'react';
import ProductCard from '../components/ProductCard';
import ProductDetailsModal from '../components/ProductDetailsModal';
import RevealOnScroll from '../components/RevealOnScroll';
import Button from '../components/Button';
import { Product, ProductOptions, ProductGroup, MemberTier } from '../types';

interface ShopPageProps {
  products: Product[];
  userTier: MemberTier; // Ajouté
  onAddToCart: (product: Product, options: ProductOptions, finalPrice: number) => void;
  onOpenAIProductAssistant: () => void;
}

const ShopPage: React.FC<ShopPageProps> = ({ products, userTier, onAddToCart, onOpenAIProductAssistant }) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [filters, setFilters] = useState({
    category: 'all' as 'all' | ProductGroup,
    subCategory: 'all',
    search: '',
  });
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'name-asc'>('name-asc');

  const allSubCategories = useMemo(() => {
    const subs = new Set<string>();
    products.forEach(p => {
      if (p.subCategory) {
        subs.add(p.subCategory);
      }
    });
    return Array.from(subs).sort();
  }, [products]);

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...products];

    // Filter by category
    if (filters.category !== 'all') {
      result = result.filter(p => p.category === filters.category);
    }

    // Filter by subCategory
    if (filters.subCategory !== 'all') {
      result = result.filter(p => p.subCategory === filters.subCategory);
    }

    // Filter by search term
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm) ||
        p.subCategory?.toLowerCase().includes(searchTerm)
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return a.name.localeCompare(b.name);
    });

    return result;
  }, [filters, sortBy, products]);

  // Group next-gen items by subCategory for display
  const nextGenGroups: { [key: string]: Product[] } = {};
  filteredAndSortedProducts.filter(p => p.category === 'next-gen').forEach(p => {
    const key = p.subCategory || 'Autres';
    if (!nextGenGroups[key]) {
      nextGenGroups[key] = [];
    }
    nextGenGroups[key].push(p);
  });

  // Order of columns/groups as requested
  const groupOrder = [
    'Accordéons longueur 4cm',
    'Accordéons longueur 6cm',
    'Accordéons longueur 9cm!',
    'Accordéons longueur 12cm!',
    'Réservé aux membres Paper VIP+'
  ];

  const SectionHeader = ({ title, subtitle, icon }: { title: string; subtitle: string; icon: string }) => (
    <div className="mb-10 text-left">
      <div className="flex items-center space-x-3 mb-2">
        <span className="text-3xl">{icon}</span>
        <h3 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">{title}</h3>
      </div>
      <p className="text-indigo-600 font-medium italic opacity-80">{subtitle}</p>
      <div className="w-16 h-1.5 bg-indigo-600 mt-4 rounded-full"></div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-24">
      <RevealOnScroll>
        <div className="text-center pt-8">
          <h2 className="text-5xl md:text-6xl font-black text-indigo-950 mb-4 tracking-tighter">
            Notre Manufacture
          </h2>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto font-light leading-relaxed">
            Chaque pli est une promesse. Explorez nos différentes gammes d'accordéons artisanaux.
          </p>
        </div>
      </RevealOnScroll>

      {/* Filter and Sort Controls */}
      <div className="bg-gray-50 p-6 rounded-2xl shadow-inner border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
        <div className="flex-grow w-full md:w-auto">
          <label htmlFor="search" className="sr-only">Rechercher</label>
          <input
            type="text"
            id="search"
            placeholder="Rechercher un accordéon..."
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            className="w-full px-5 py-3 rounded-full border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-gray-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          {/* Category Filter */}
          <select
            value={filters.category}
            onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value as ProductGroup | 'all' }))}
            className="flex-grow md:flex-grow-0 min-w-[120px] px-4 py-3 rounded-full border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer"
          >
            <option value="all">Toutes Catégories</option>
            <option value="classic">Classique</option>
            <option value="next-gen">Nouvelle Génération</option>
            <option value="best-seller">Meilleures Ventes</option>
          </select>

          {/* Sub-Category Filter (only for Next-Gen if selected, otherwise all) */}
          {(filters.category === 'next-gen' || filters.category === 'all') && (
            <select
              value={filters.subCategory}
              onChange={(e) => setFilters(prev => ({ ...prev, subCategory: e.target.value }))}
              className="flex-grow md:flex-grow-0 min-w-[150px] px-4 py-3 rounded-full border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer"
            >
              <option value="all">Toutes Longueurs</option>
              {allSubCategories.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          )}

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'price-asc' | 'price-desc' | 'name-asc')}
            className="flex-grow md:flex-grow-0 min-w-[120px] px-4 py-3 rounded-full border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none appearance-none cursor-pointer"
          >
            <option value="name-asc">Trier par Nom (A-Z)</option>
            <option value="price-asc">Trier par Prix (croissant)</option>
            <option value="price-desc">Trier par Prix (décroissant)</option>
          </select>
        </div>

        {/* AI Assistant Button */}
        <Button 
          onClick={onOpenAIProductAssistant} 
          variant="outline"
          className="w-full md:w-auto mt-4 md:mt-0 text-indigo-700 border-indigo-200 hover:bg-indigo-50 text-sm py-3 px-5 uppercase tracking-wide font-black"
        >
          Besoin d'aide pour choisir ? <span className="ml-2 text-lg">💡</span>
        </Button>
      </div>


      {/* Display Filtered/Sorted Products */}
      {filteredAndSortedProducts.length === 0 && (
        <div className="text-center py-20 text-gray-400 text-lg italic">
          Aucun produit ne correspond à vos critères de recherche.
        </div>
      )}

      {/* Best-Seller Section (only if not filtered by category and search is empty) */}
      {filters.category === 'all' && !filters.search && !filters.subCategory && (
        <section>
            <RevealOnScroll>
                <SectionHeader 
                    title="Nos Meilleures Ventes" 
                    subtitle="Les favoris de notre communauté d'artistes du papier." 
                    icon="⭐"
                />
            </RevealOnScroll>
            <RevealOnScroll delay={100}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredAndSortedProducts.filter(p => p.category === 'best-seller').map((product) => (
                        <ProductCard 
                            key={product.id} 
                            product={product} 
                            onAddToCart={() => setSelectedProduct(product)}
                            onViewDetails={(p) => setSelectedProduct(p)}
                        />
                    ))}
                </div>
            </RevealOnScroll>
        </section>
      )}


      {/* Next-Gen Section (Split by columns/categories) */}
      {filteredAndSortedProducts.some(p => p.category === 'next-gen') && (
        <section>
          <RevealOnScroll>
            <SectionHeader 
              title="Nouvelle Génération" 
              subtitle="Tri par largeur de pli. L'innovation technique à votre portée." 
              icon="⚡"
            />
          </RevealOnScroll>
          
          <div className="space-y-16">
            {groupOrder.map((groupTitle, index) => {
              // Only show groups that have products after filtering
              const productsInGroup = filteredAndSortedProducts.filter(p => p.subCategory === groupTitle);
              if (productsInGroup.length === 0) return null;

              const isVipGroup = groupTitle.includes('VIP');

              return (
                <RevealOnScroll key={groupTitle} delay={index * 100}>
                  <div className={`rounded-3xl p-6 ${isVipGroup ? 'bg-gray-900 border-2 border-yellow-500 shadow-2xl' : 'bg-gray-50'}`}>
                    <h4 className={`text-2xl font-black uppercase mb-6 flex items-center gap-2 ${isVipGroup ? 'text-yellow-400' : 'text-gray-800'}`}>
                      {isVipGroup && <span>👑</span>}
                      {groupTitle}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {productsInGroup.map((product) => (
                        <ProductCard 
                          key={product.id} 
                          product={product} 
                          onAddToCart={() => setSelectedProduct(product)}
                          onViewDetails={(p) => setSelectedProduct(p)}
                        />
                      ))}
                    </div>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </section>
      )}

      {/* Classics Section */}
      {filteredAndSortedProducts.some(p => p.category === 'classic') && (
        <section>
          <RevealOnScroll>
            <SectionHeader 
              title="Accordéons Classiques" 
              subtitle="L'essence du papier, le respect des traditions de pliage PaperPRO." 
              icon="📄"
            />
          </RevealOnScroll>
          <RevealOnScroll delay={200}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredAndSortedProducts.filter(p => p.category === 'classic').map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onAddToCart={() => setSelectedProduct(product)}
                  onViewDetails={(p) => setSelectedProduct(p)}
                />
              ))}
            </div>
          </RevealOnScroll>
        </section>
      )}

      <ProductDetailsModal 
        product={selectedProduct}
        userTier={userTier} // Propagée
        onClose={() => setSelectedProduct(null)}
        onAddToCart={onAddToCart}
      />
    </div>
  );
};

export default ShopPage;