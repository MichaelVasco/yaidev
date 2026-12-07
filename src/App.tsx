import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Auth from "./pages/Auth.tsx";
import ResetPassword from "./pages/ResetPassword.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import SocialMediaManager from "./pages/SocialMediaManager.tsx";
import EmailManager from "./pages/EmailManager.tsx";
import OfficeManager from "./pages/OfficeManager.tsx";
import CompanyManager from "./pages/CompanyManager.tsx";
import ProjectAssistant from "./pages/ProjectAssistant.tsx";
import Pricing from "./pages/Pricing.tsx";
import PaymentSuccess from "./pages/PaymentSuccess.tsx";
import Admin from "./pages/Admin.tsx";
import Workspace from "./pages/Workspace.tsx";
import WorkspaceNew from "./pages/WorkspaceNew.tsx";
import GovernanceModule from "./pages/GovernanceModule.tsx";
import ScrollToHash from "./components/ScrollToHash";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <ScrollToHash />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/social" element={<SocialMediaManager />} />
            <Route path="/email" element={<EmailManager />} />
            <Route path="/office" element={<OfficeManager />} />
            <Route path="/company" element={<CompanyManager />} />
            <Route path="/assistant" element={<ProjectAssistant />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/payment/success" element={<PaymentSuccess />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/workspace/new" element={<WorkspaceNew />} />
            <Route path="/workspace/:id" element={<Workspace />} />
            <Route path="/platform/:module" element={<GovernanceModule />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
