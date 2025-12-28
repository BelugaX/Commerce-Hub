import { Link, useLocation } from "wouter";
import { Search, ShoppingCart, User, Menu, LogOut, Package } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";

export default function Header() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [location, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setLocation(`/products?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white shadow-sm">
      <div className="container-wide flex h-16 items-center gap-4">
        {/* Mobile Menu Trigger */}
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>

        {/* Logo */}
        <Link href="/" className="mr-4 flex items-center gap-2 font-display text-xl font-bold tracking-tight text-primary">
          <Package className="h-6 w-6 text-primary" />
          <span>MarketPlus</span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-2xl hidden md:flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search products, brands and categories..."
              className="pl-9 w-full bg-slate-50 border-slate-200 focus:bg-white transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold">
            Search
          </Button>
        </form>

        <div className="flex flex-1 items-center justify-end gap-2 md:gap-4">
          {/* Cart */}
          <Link href="/cart">
            <Button variant="ghost" className="relative gap-2">
              <ShoppingCart className="h-5 w-5" />
              <span className="hidden md:inline font-medium">Cart</span>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Button>
          </Link>

          {/* User Menu */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="hidden md:flex flex-col items-start text-xs">
                    <span className="text-muted-foreground">Hello,</span>
                    <span className="font-bold truncate max-w-[100px]">{user.name}</span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setLocation("/orders")}>
                  Orders & Returns
                </DropdownMenuItem>
                {user.role === "seller" && (
                  <DropdownMenuItem onClick={() => setLocation("/seller")}>
                    Seller Dashboard
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/register">
                <Button variant="default" className="hidden md:flex">Register</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
      
      {/* Mobile Search - Only visible on small screens */}
      <div className="md:hidden border-t px-4 py-2 bg-slate-50">
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input 
            placeholder="Search..." 
            className="bg-white" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Button size="icon" type="submit" variant="secondary"><Search className="h-4 w-4" /></Button>
        </form>
      </div>
    </header>
  );
}
