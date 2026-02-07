import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import IOCLookup from "./pages/IOCLookup";
import ChatbotPage from "./pages/ChatbotPage";
import Incidents from "./pages/Incidents";
import Evidence from "./pages/Evidence";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

import Login from "./pages/Login";
import Register from "./pages/Register";
import EvidenceDetail from "./pages/EvidenceDetail";
import SettingsPage from "./pages/Settings";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Index />} />
          <Route path="/lookup" element={<IOCLookup />} />
          <Route path="/chatbot" element={<ChatbotPage />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/evidence" element={<Evidence />} />
          <Route path="/evidence/:id" element={<EvidenceDetail />} />
          <Route path="/settings" element={<SettingsPage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
