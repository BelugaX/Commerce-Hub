import { useProducts, useCategories } from "@/hooks/use-products";
import ProductCard from "@/components/ProductCard";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { ArrowRight, Star, TrendingUp, ShieldCheck, Truck } from "lucide-react";

export default function Home() {
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: categories, isLoading: categoriesLoading } = useCategories();

  // Mock featured products logic (in real app, this would be a filtered query)
  const deals = products?.filter(p => p.isDeal).slice(0, 4) || [];
  const featured = products?.slice(0, 8) || [];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Header />

      {/* Hero Section */}
      <section className="bg-slate-900 text-white py-12 md:py-20 relative overflow-hidden">
        {/* Abstract background pattern */}
        <div className="absolute inset-0 bg-primary/20 opacity-20 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-400 via-transparent to-transparent"></div>
        
        <div className="container-wide relative z-10 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/20 text-secondary text-sm font-semibold border border-secondary/30">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Premium Collection 2024</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold leading-tight">
              Discover the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Future</span> of Shopping
            </h1>
            <p className="text-lg text-slate-300 max-w-lg">
              Explore our curated selection of premium products with same-day delivery and buyer protection.
            </p>
            <div className="flex gap-4">
              <Link href="/products">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-8 h-12 rounded-full text-base">
                  Shop Now
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="border-white/20 text-white hover:bg-white/10 px-8 h-12 rounded-full text-base">
                View Deals
              </Button>
            </div>
          </div>
          <div className="hidden md:block relative">
            {/* Using a placeholder since no real hero image available */}
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-slate-800 aspect-video">
               <img 
                 src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=2070" 
                 alt="Shopping Hero" 
                 className="w-full h-full object-cover opacity-80"
               />
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <div className="bg-white border-b">
        <div className="container-wide py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Truck, title: "Free Shipping", desc: "On orders over $50" },
            { icon: ShieldCheck, title: "Secure Payment", desc: "100% protected payments" },
            { icon: TrendingUp, title: "Best Prices", desc: "Guaranteed low prices" },
            { icon: Star, title: "Top Quality", desc: "Curated premium products" },
          ].map((feature, i) => (
            <div key={i} className="flex items-center gap-4 p-2">
              <div className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-blue-50 flex items-center justify-center text-primary shrink-0">
                <feature.icon className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <div>
                <h4 className="font-bold text-sm md:text-base text-slate-900">{feature.title}</h4>
                <p className="text-xs md:text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="container-wide py-12">
        <div className="flex justify-between items-end mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Shop by Category</h2>
          <Link href="/products">
            <Button variant="link" className="text-primary gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
        
        {categoriesLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {categories?.map((cat) => (
              <Link key={cat.id} href={`/products?category=${cat.id}`}>
                <div className="group cursor-pointer">
                  <div className="aspect-square rounded-xl bg-white border shadow-sm p-4 mb-3 group-hover:shadow-md group-hover:border-primary/50 transition-all flex items-center justify-center">
                    {/* Placeholder for category icon/image */}
                    <img 
                      src={cat.imageUrl || `https://placehold.co/150x150?text=${cat.name.charAt(0)}`} 
                      alt={cat.name} 
                      className="w-full h-full object-contain opacity-80 group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="text-center font-medium text-slate-700 group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Deals Section */}
      {deals.length > 0 && (
        <section className="bg-white py-12 mb-12 border-y">
          <div className="container-wide">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-red-100 rounded-lg text-red-600">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Deals of the Day</h2>
              <div className="ml-auto flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded text-sm font-bold animate-pulse">
                Ends in 04:23:12
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {deals.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="container-wide pb-12">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-8">Recommended For You</h2>
        
        {productsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-[200px] w-full rounded-xl" />
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
