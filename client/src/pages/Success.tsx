import { useLocation } from "wouter";
import { CheckCircle2, FileText, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { jsPDF } from "jspdf";

export default function PaymentSuccess() {
  const [, setLocation] = useLocation();

  const downloadInvoice = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("MarketPlus Invoice", 20, 20);
    doc.setFontSize(12);
    doc.text(`Order ID: #${Math.floor(Math.random() * 1000000)}`, 20, 40);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 50);
    doc.text("Status: Paid", 20, 60);
    doc.text("Thank you for your purchase!", 20, 80);
    doc.save("invoice.pdf");
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-background">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <CheckCircle2 className="w-16 h-16 text-green-500" />
          </div>
          <CardTitle className="text-2xl font-bold">Payment Successful!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground">
            Your order has been placed successfully. We'll send you an email with the tracking details shortly.
          </p>
          <div className="flex flex-col gap-3">
            <Button onClick={downloadInvoice} variant="outline" className="w-full">
              <FileText className="mr-2 h-4 w-4" /> Download Invoice
            </Button>
            <Button onClick={() => setLocation("/")} className="w-full">
              <Home className="mr-2 h-4 w-4" /> Back to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
