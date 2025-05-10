
"use client";

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { OrderItem, TicketType as TicketTypeType } from '@/lib/types'; // Renamed TicketType to avoid conflict
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
// Label removed as FormLabel is used
import { Separator } from '@/components/ui/separator';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Calendar, CreditCard, DollarSign, Loader2, Lock, Mail, MapPin, ShoppingCart, User, CheckCircle2, Ticket as TicketIcon } from 'lucide-react';
// cn import is not used in this file
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/breadcrumbs';
import { useAuth } from '@/hooks/useAuth';
import { addOrder, updateTicketSoldCount } from '@/services/orderService'; // Assuming this service exists
import { getTicketTypesForEvent } from '@/services/eventService'; // To verify ticket availability


interface CheckoutItem {
  ticketTypeId: string;
  ticketTypeName: string;
  quantity: number;
  unitPrice: number;
}
interface CheckoutData {
  eventId: string;
  eventName: string;
  eventDate: string;
  eventLocation: string;
  eventImageUrl: string;
  items: CheckoutItem[];
  totalAmount: number;
}

const checkoutFormSchema = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters."),
  email: z.string().email("Invalid email address."),
  cardNumber: z.string().length(16, "Card number must be 16 digits.").regex(/^\d+$/, "Card number must be digits only."),
  expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Expiry date must be MM/YY."),
  cvv: z.string().length(3, "CVV must be 3 digits.").regex(/^\d+$/, "CVV must be digits only."),
});

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth(); 

  const [checkoutData, setCheckoutData] = React.useState<CheckoutData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true); 
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [breadcrumbItems, setBreadcrumbItems] = React.useState<BreadcrumbItem[]>([]);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      cardNumber: "",
      expiryDate: "",
      cvv: "",
    },
  });

  React.useEffect(() => {
    if (!authLoading && currentUser) {
      form.setValue('fullName', currentUser.name || '');
      form.setValue('email', currentUser.email || '');
    }
  }, [authLoading, currentUser, form]);


  React.useEffect(() => {
    try {
      const data = localStorage.getItem('eventCheckoutCart');
      if (data) {
        const parsedData = JSON.parse(data) as CheckoutData;
        if (parsedData.eventId && parsedData.items && parsedData.totalAmount !== undefined) {
          setCheckoutData(parsedData);
          const items: BreadcrumbItem[] = [
            {
              label: `Event: ${parsedData.eventName.substring(0, 25)}${parsedData.eventName.length > 25 ? '...' : ''}`,
              href: `/events/${parsedData.eventId}`,
              icon: TicketIcon,
            },
            { label: "Billing & Payment", isCurrent: true, icon: CreditCard },
            { label: "Confirmation", isDisabled: true, icon: CheckCircle2 },
          ];
          setBreadcrumbItems(items);
        } else {
          throw new Error("Invalid cart data structure");
        }
      } else {
        toast({ title: "Cart Empty", description: "Your cart is empty. Please add tickets first.", variant: "destructive" });
        router.push('/buyer');
      }
    } catch (error) {
      console.error("Error loading cart from localStorage:", error);
      toast({ title: "Error", description: "Could not load your cart. Please try again.", variant: "destructive" });
      router.push('/buyer');
    } finally {
      setIsLoading(false); 
    }
  }, [router, toast]);

  const onSubmit = async (values: CheckoutFormValues) => {
    if (!checkoutData) return;
    if (authLoading) {
        toast({title: "Authenticating", description: "Please wait...", variant: "default"});
        return;
    }
    if (!currentUser) {
        toast({ title: "Login Required", description: "Please login to complete your purchase.", variant: "destructive" });
        localStorage.setItem('redirectAfterLogin', '/checkout');
        router.push('/login'); 
        return;
    }

    setIsProcessing(true);
    
    try {
      // Verify ticket availability before proceeding (important step)
      const eventTicketTypes = await getTicketTypesForEvent(checkoutData.eventId);
      for (const item of checkoutData.items) {
        const ticketType = eventTicketTypes.find(tt => tt.id === item.ticketTypeId);
        if (!ticketType || (ticketType.quantity - ticketType.sold) < item.quantity) {
          toast({
            title: "Ticket Availability Changed",
            description: `Sorry, ${item.ticketTypeName} tickets are no longer available in the quantity you requested. Please adjust your cart.`,
            variant: "destructive",
            duration: 7000,
          });
          setIsProcessing(false);
          // Optionally redirect back to event page or refresh cart
          // router.push(`/events/${checkoutData.eventId}`);
          return;
        }
      }

      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate payment processing

      const orderItems: OrderItem[] = checkoutData.items.map(item => ({
        ticketTypeId: item.ticketTypeId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      }));

      const newOrderData = {
        buyerId: currentUser.id, 
        eventId: checkoutData.eventId,
        items: orderItems,
        totalAmount: checkoutData.totalAmount,
        orderDate: new Date().toISOString(),
        status: 'confirmed' as 'confirmed',
      };

      const createdOrder = await addOrder(newOrderData); 

      // Update sold counts for each ticket type
      for (const item of orderItems) {
        await updateTicketSoldCount(checkoutData.eventId, item.ticketTypeId, item.quantity);
      }

      localStorage.removeItem('eventCheckoutCart');
      toast({
        title: "Purchase Successful!",
        description: `Your order #${createdOrder.id} for ${checkoutData.eventName} has been confirmed.`,
        duration: 5000,
      });
      router.push('/buyer/orders');

    } catch (error) {
      console.error("Error during checkout process:", error);
      toast({
        title: "Checkout Failed",
        description: "An unexpected error occurred during checkout. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading || authLoading) { 
    return <div className="flex justify-center items-center min-h-[300px]"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }

  if (!checkoutData) {
    return (
      <Card className="shadow-xl">
        <CardHeader><CardTitle className="text-2xl text-center">Checkout Error</CardTitle></CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">Could not load your order details. Your cart might be empty or an error occurred.</p>
          <div className="mt-6 text-center"><Button onClick={() => router.push('/buyer')}>Discover Events</Button></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {breadcrumbItems.length > 0 && <Breadcrumbs items={breadcrumbItems} className="mb-8" />}
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="text-3xl flex items-center"><ShoppingCart className="mr-3 h-8 w-8 text-primary"/> Billing & Payment</CardTitle>
              <CardDescription>Complete your purchase by providing your details.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  <section>
                    <h3 className="text-xl font-semibold mb-4 border-b pb-2">Billing Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="fullName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center"><User className="mr-2 h-4 w-4 text-muted-foreground"/>Full Name</FormLabel>
                            <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center"><Mail className="mr-2 h-4 w-4 text-muted-foreground"/>Email Address</FormLabel>
                            <FormControl><Input type="email" placeholder="you@example.com" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </section>

                  <section>
                    <h3 className="text-xl font-semibold mb-4 border-b pb-2">Payment Details</h3>
                    <div className="p-3 mb-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 rounded-md">
                      <p className="text-sm"><Lock className="inline h-4 w-4 mr-1"/> This is a mock payment form. Do not enter real card details.</p>
                    </div>
                    <div className="space-y-6">
                      <FormField
                        control={form.control}
                        name="cardNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center"><CreditCard className="mr-2 h-4 w-4 text-muted-foreground"/>Card Number</FormLabel>
                            <FormControl><Input placeholder="0000 0000 0000 0000" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="expiryDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center"><Calendar className="mr-2 h-4 w-4 text-muted-foreground"/>Expiry Date</FormLabel>
                              <FormControl><Input placeholder="MM/YY" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="cvv"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center"><Lock className="mr-2 h-4 w-4 text-muted-foreground"/>CVV</FormLabel>
                              <FormControl><Input placeholder="123" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </section>
                  
                  <Button type="submit" className="w-full text-lg py-3" disabled={isProcessing || authLoading}>
                    {isProcessing || authLoading ? (
                      <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
                    ) : (
                      <><DollarSign className="mr-2 h-5 w-5"/> Confirm & Pay ${checkoutData.totalAmount.toFixed(2)}</>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-1">
          <Card className="shadow-xl sticky top-24">
            <CardHeader><CardTitle className="text-2xl">Order Summary</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="relative aspect-video w-full rounded-md overflow-hidden mb-4">
                <Image src={checkoutData.eventImageUrl || "https://picsum.photos/seed/eventplaceholder/300/200"} alt={checkoutData.eventName} layout="fill" objectFit="cover" data-ai-hint="event poster small" />
              </div>
              <h3 className="text-xl font-semibold">{checkoutData.eventName}</h3>
              <p className="text-sm text-muted-foreground flex items-center"><Calendar className="mr-2 h-4 w-4"/>{new Date(checkoutData.eventDate).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</p>
              <p className="text-sm text-muted-foreground flex items-center"><MapPin className="mr-2 h-4 w-4"/>{checkoutData.eventLocation}</p>
              <Separator />
              <ul className="space-y-2">
                {checkoutData.items.map(item => (
                  <li key={item.ticketTypeId} className="flex justify-between items-center text-sm">
                    <div>
                      <p className="font-medium text-foreground">{item.ticketTypeName} (x{item.quantity})</p>
                      <p className="text-xs text-muted-foreground">@ ${item.unitPrice.toFixed(2)} each</p>
                    </div>
                    <p className="text-foreground font-medium">${(item.quantity * item.unitPrice).toFixed(2)}</p>
                  </li>
                ))}
              </ul>
              <Separator />
              <div className="flex justify-between items-center text-lg font-bold text-primary">
                <span>Total</span>
                <span>${checkoutData.totalAmount.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full" onClick={() => router.back()} disabled={isProcessing}>
                Modify Order
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  );
}
