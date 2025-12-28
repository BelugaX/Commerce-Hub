import { useProduct } from "@/hooks/use-products";
import { useRoute, Link } from "wouter";
import Header from "@/components/Header";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Truck, Shield, RotateCcw, ShoppingCart, Heart, Share2 } from "lucide-react";
import { useState } from "react";
import { Separator } from "@/components/ui/separator";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:id");
  const id = parseInt(params?.id || "0");
  const { data: product, isLoading, error } = useProduct(id);
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="container-wide py-8">
          <div className="grid md:grid-cols-2 gap-8 bg-white p-8 rounded-2xl shadow-sm border">
            <Skeleton className="h-[500px] rounded-xl" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Product Not Found</h2>
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const discount = product.originalPrice 
    ? Math.round(((parseFloat(product.originalPrice) - parseFloat(product.price as string)) / parseFloat(product.originalPrice)) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Header />
      
      <div className="container-wide py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-6 md:p-10 rounded-3xl shadow-sm border">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square relative rounded-2xl overflow-hidden bg-gray-50 border">
              <img 
                src={product.images[selectedImage] || "https://placehold.co/600x600/png?text=No+Image"} 
                alt={product.title} 
                className="object-contain w-full h-full mix-blend-multiply"
              />
              {product.isDeal && (
                <Badge className="absolute top-4 left-4 bg-red-600 text-lg px-3 py-1">DEAL</Badge>
              )}
            </div>
            
            <div className="flex gap-4 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${
                    selectedImage === idx ? "border-primary ring-2 ring-primary/20" : "border-transparent hover:border-gray-300"
                  }`}
                >
                  <img src={img} alt={`View ${idx + 1}`} className="object-cover w-full h-full" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1 text-yellow-500">
                <Star className="fill-current w-5 h-5" />
                <span className="font-bold text-slate-900">{product.rating}</span>
                <span className="text-slate-400 text-sm ml-1">{product.reviewCount} Reviews</span>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-500 rounded-full">
                  <Heart className="w-5 h-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-slate-400 hover:text-primary rounded-full">
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-4 leading-tight">
              {product.title}
            </h1>

            <div className="mb-6 flex items-baseline gap-4">
              <span className="text-4xl font-bold text-slate-900">${product.price}</span>
              {product.originalPrice && (
                <>
                  <span className="text-xl text-slate-400 line-through">${product.originalPrice}</span>
                  <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100 px-2 py-1 text-sm">
                    {discount}% OFF
                  </Badge>
                </>
              )}
            </div>

            <p className="text-slate-600 text-lg leading-relaxed mb-8">
              {product.description}
            </p>

            <Separator className="my-6" />

            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-lg text-primary">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Free Delivery</h4>
                  <p className="text-xs text-muted-foreground">Orders over $50</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-50 rounded-lg text-primary">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">30 Days Return</h4>
                  <p className="text-xs text-muted-foreground">If goods have problems</p>
                </div>
              </div>
            </div>

            <div className="mt-auto space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center border rounded-lg h-12">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 h-full hover:bg-slate-50 text-slate-600 font-bold"
                  >-</button>
                  <span className="w-12 text-center font-semibold">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(Math.min(Number(product.stock), quantity + 1))}
                    className="px-4 h-full hover:bg-slate-50 text-slate-600 font-bold"
                  >+</button>
                </div>
                <div className="text-sm">
                  <span className={Number(product.stock) > 0 ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                    {Number(product.stock) > 0 ? `In Stock (${product.stock} available)` : "Out of Stock"}
                  </span>
                </div>
              </div>

              <div className="flex gap-4">
                <Button 
                  size="lg" 
                  className="flex-1 h-14 text-lg bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                  onClick={() => addToCart(product, quantity)}
                  disabled={Number(product.stock) === 0}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>
                <Button size="lg" variant="outline" className="flex-1 h-14 text-lg border-2">
                  Buy Now
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
