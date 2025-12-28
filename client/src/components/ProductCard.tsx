import { Product } from "@shared/schema";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart } from "lucide-react";
import { Link } from "wouter";
import { useCart } from "@/hooks/use-cart";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
  };

  const discount = product.originalPrice 
    ? Math.round(((parseFloat(product.originalPrice) - parseFloat(product.price as string)) / parseFloat(product.originalPrice)) * 100)
    : 0;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <Link href={`/products/${product.id}`} className="block h-full">
        <Card className="h-full overflow-hidden border-transparent shadow-sm hover:shadow-lg transition-shadow duration-200">
          <div className="aspect-[4/3] relative bg-gray-100 overflow-hidden group">
            <img
              src={product.images[0] || "https://placehold.co/600x400/png?text=Product"}
              alt={product.title}
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
            />
            {product.isDeal && (
              <Badge className="absolute top-2 left-2 bg-red-600 hover:bg-red-700">
                DEAL OF THE DAY
              </Badge>
            )}
            {discount > 0 && (
              <Badge className="absolute top-2 right-2 bg-green-600 hover:bg-green-700">
                {discount}% OFF
              </Badge>
            )}
          </div>
          
          <CardContent className="p-4">
            <div className="mb-2 flex items-center gap-1 text-sm text-yellow-500">
              <Star className="fill-current w-4 h-4" />
              <span className="font-medium text-slate-700">{product.rating || "4.5"}</span>
              <span className="text-slate-400">({product.reviewCount || 128})</span>
            </div>
            
            <h3 className="font-semibold text-slate-900 line-clamp-2 min-h-[3rem] mb-2 hover:text-primary transition-colors">
              {product.title}
            </h3>
            
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-slate-900">${product.price}</span>
              {product.originalPrice && (
                <span className="text-sm text-slate-500 line-through">${product.originalPrice}</span>
              )}
            </div>
            
            {Number(product.stock) < 10 && Number(product.stock) > 0 && (
              <p className="mt-1 text-xs text-red-600 font-medium">Only {product.stock} left!</p>
            )}
          </CardContent>
          
          <CardFooter className="p-4 pt-0 mt-auto">
            <Button 
              className="w-full gap-2 bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold"
              onClick={handleAddToCart}
              disabled={Number(product.stock) === 0}
            >
              <ShoppingCart className="w-4 h-4" />
              {Number(product.stock) === 0 ? "Out of Stock" : "Add to Cart"}
            </Button>
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
