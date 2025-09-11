import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Marketplace from "@/pages/marketplace";
import RacetteCollection from "@/pages/racette-collection";
import Community from "@/pages/community";
import Join from "@/pages/join";
import About from "@/pages/about";
import Product from "@/pages/product";
import Seller from "@/pages/seller";
import Contact from "@/pages/contact";
import FAQ from "@/pages/faq";
import Dashboard from "@/pages/dashboard";
import AccountSettings from "@/pages/account-settings";
import ManageProducts from "@/pages/manage-products";
import ManageStores from "@/pages/manage-stores";
import ManageSubscriptions from "@/pages/manage-subscriptions";
import ManageUsers from "@/pages/manage-users";
import PaymentAnalytics from "@/pages/payment-analytics";
import SystemSettings from "@/pages/system-settings";
import ImageManager from "@/pages/image-manager";
import Landing from "@/pages/landing";
import Checkout from "@/pages/checkout";
import Cart from "@/pages/cart";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

function Router() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/marketplace" component={Marketplace} />
          <Route path="/racette-collection" component={RacetteCollection} />
          <Route path="/community" component={Community} />
          <Route path="/join" component={Join} />
          <Route path="/about" component={About} />
          <Route path="/product/:id" component={Product} />
          <Route path="/seller/:id" component={Seller} />
          <Route path="/contact" component={Contact} />
          <Route path="/faq" component={FAQ} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/account-settings" component={AccountSettings} />
          <Route path="/manage-products" component={ManageProducts} />
          <Route path="/manage-stores" component={ManageStores} />
          <Route path="/manage-subscriptions" component={ManageSubscriptions} />
          <Route path="/manage-users" component={ManageUsers} />
          <Route path="/payment-analytics" component={PaymentAnalytics} />
          <Route path="/system-settings" component={SystemSettings} />
          <Route path="/image-manager" component={ImageManager} />
          <Route path="/landing" component={Landing} />
          <Route path="/cart" component={Cart} />
          <Route path="/checkout" component={Checkout} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
