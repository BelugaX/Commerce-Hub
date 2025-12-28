import { useOrders } from "@/hooks/use-orders";
import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Package, Clock, Truck, CheckCircle, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";

export default function Orders() {
  const { data: orders, isLoading } = useOrders();
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="container-wide py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">Please login to view orders</h2>
          <Link href="/login"><Button>Login</Button></Link>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "delivered": return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "shipped": return <Truck className="w-5 h-5 text-blue-600" />;
      case "processing": return <Clock className="w-5 h-5 text-yellow-600" />;
      case "cancelled": return <AlertCircle className="w-5 h-5 text-red-600" />;
      default: return <Package className="w-5 h-5 text-slate-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered": return "bg-green-100 text-green-700 hover:bg-green-100";
      case "shipped": return "bg-blue-100 text-blue-700 hover:bg-blue-100";
      case "processing": return "bg-yellow-100 text-yellow-700 hover:bg-yellow-100";
      case "cancelled": return "bg-red-100 text-red-700 hover:bg-red-100";
      default: return "bg-slate-100 text-slate-700 hover:bg-slate-100";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <Header />
      
      <div className="container-wide py-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-8">My Orders</h1>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-40 w-full rounded-2xl" />
            ))}
          </div>
        ) : orders?.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border shadow-sm">
            <Package className="w-16 h-16 mx-auto text-slate-300 mb-4" />
            <h2 className="text-xl font-bold text-slate-700">No orders yet</h2>
            <p className="text-slate-500 mb-6">Looks like you haven't bought anything yet.</p>
            <Link href="/products">
              <Button>Start Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders?.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl border shadow-sm overflow-hidden">
                <div className="p-6 border-b bg-slate-50/50 flex flex-wrap gap-4 justify-between items-center">
                  <div className="space-y-1">
                    <p className="text-sm text-slate-500 uppercase tracking-wide font-semibold">Order ID</p>
                    <p className="font-mono text-slate-900">#{order.id.toString().padStart(6, '0')}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-slate-500 uppercase tracking-wide font-semibold">Date Placed</p>
                    <p className="text-slate-900">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-slate-500 uppercase tracking-wide font-semibold">Total Amount</p>
                    <p className="text-slate-900 font-bold">${order.total}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className={getStatusColor(order.status)}>
                      <span className="mr-2">{getStatusIcon(order.status)}</span>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex justify-between items-center">
                     <p className="text-slate-600">Items in this order are being processed.</p>
                     <Button variant="outline" size="sm">View Invoice</Button>
                  </div>
                  {/* In a real app, map order items here */}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
