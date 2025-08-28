import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Dashboard } from "@/pages/Dashboard";
import { Login } from "@/pages/Login";
import { Site } from "@/pages/Site";
import { CRM } from "@/pages/CRM";
import { Comercial } from "@/pages/Comercial";
import { ZapMaster } from "./pages/ZapMaster";
import { Integracoes } from "./pages/Integracoes";
import { Perfil } from "./pages/Perfil";
import { Relatorios } from "./pages/Relatorios";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="crm" element={<CRM />} />
              <Route path="site" element={<Site />} />
              <Route path="zapmaster" element={<ZapMaster />} />
              <Route path="comercial" element={<Comercial />} />
              <Route path="integracoes" element={<Integracoes />} />
              <Route path="perfil" element={<Perfil />} />
              <Route path="relatorios" element={<Relatorios />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
