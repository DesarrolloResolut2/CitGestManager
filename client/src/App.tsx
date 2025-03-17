import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import Governance from "@/pages/governance";
import Projects from "@/pages/projects";
import Territory from "@/pages/territory";
import Events from "@/pages/events";
import Evaluation from "@/pages/evaluation";
import Documents from "@/pages/documents";
import Support from "@/pages/support";
import { ProtectedRoute } from "./lib/protected-route";
import { AuthProvider } from "@/hooks/use-auth";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/gobernanza" component={Governance} />
      <ProtectedRoute path="/proyectos" component={Projects} />
      <ProtectedRoute path="/territorio" component={Territory} />
      <ProtectedRoute path="/eventos" component={Events} />
      <ProtectedRoute path="/evaluacion" component={Evaluation} />
      <ProtectedRoute path="/documentos" component={Documents} />
      <ProtectedRoute path="/soporte" component={Support} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
