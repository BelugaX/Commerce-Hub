import { useCart } from "@/hooks/use-cart";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useCreateOrder } from "@/hooks/use-orders";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

export default function Cart() {
  const { items, total, removeFromCart, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();
  const { mutate: createOrder, isPending } = useCreateOrder();
  const { toast } = useToast();

  const handleCheckout = () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to place an order",
        variant: "destructive",
      });
      return;
    }

    createOrder(
      {
        items: items.map(item => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      },
      {
        onSuccess: () => {
          clearCart();
          toast({
            title: "Order Placed Successfully",
            description: "Check your email for confirmation.",
          });
          window.location.href = "/orders";
        },
        onError: (error) => {
          toast({
            title: "Failed to place order",
            description: error.message,
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Header />

      <div className="container-wide py-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border shadow-sm">
            <img 
              src="https://cdn-icons-png.flaticon.com/512/2038/2038854.png" 
              alt="Empty Cart" 
              className="w-48 h-48 mx-auto mb-6 opacity-50" 
            />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Your cart is empty</h2>
            <p className="text-slate-500 mb-8">Looks like you haven't added any items yet.</p>
            <Link href="/products">
              <Button size="lg" className="px-8">Start Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                {items.map((item, index) => (
                  <div key={item.id}>
                    <div className="p-6 flex gap-6">
                      <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-md border bg-slate-50">
                        <img
                          src={item.images[0] || "https://placehold.co/100x100"}
                          alt={item.title}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-slate-900 hover:text-primary">
                              <Link href={`/products/${item.id}`}>{item.title}</Link>
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">Sold by: Amazon Retail</p>
                          </div>
                          <p className="font-bold text-lg">${item.price}</p>
                        </div>

                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center border rounded-lg">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-2 hover:bg-slate-50 text-slate-600"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-10 text-center font-medium text-sm">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-2 hover:bg-slate-50 text-slate-600"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Remove
                          </Button>
                        </div>
                      </div>
                    </div>
                    {index < items.length - 1 && <Separator />}
                  </div>
                ))}
              </div>
            </div>

            {/* Summary Card */}
            <div className="lg:col-span-1">
              <div className="bg-white p-6 rounded-2xl shadow-sm border sticky top-24">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Order Summary</h3>
                
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Subtotal ({items.length} items)</span>
                    <span className="font-medium">${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Shipping</span>
                    <span className="font-medium text-green-600">Free</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Tax estimate</span>
                    <span className="font-medium">${(total * 0.08).toFixed(2)}</span>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <div className="flex justify-between text-lg font-bold text-slate-900">
                    <span>Total</span>
                    <span>${(total * 1.08).toFixed(2)}</span>
                  </div>
                </div>

                <Button 
                  className="w-full mt-6 h-12 text-lg bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold"
                  onClick={handleCheckout}
                  disabled={isPending}
                >
                  {isPending ? "Processing..." : "Proceed to Checkout"}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                
                <p className="text-xs text-center text-slate-400 mt-4">
                  Secure checkout powered by Stripe.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
