import { Switch, Route, Redirect } from "wouter";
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
import SupportAdmin from "@/pages/support-admin";
import CITCenterDetail from "@/pages/cit-center-detail";
import CitActions from "@/pages/cit-actions";
import Surveys from "@/pages/surveys";
import SurveysAdmin from "@/pages/surveys-admin";
import Survey from "@/pages/survey";
import SurveyResults from "@/pages/survey-results";
import UsersManagement from "@/pages/users-management";
import UserProfile from "@/pages/user-profile";
import UserEvaluation from "@/pages/user-evaluation";
import { ProtectedRoute, UserRole } from "./lib/protected-route";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

// Componente para redirigir a los usuarios según su rol
function RootRedirect() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-neutral-600">Cargando...</span>
      </div>
    );
  }
  
  // Si no hay usuario, redirigir a la página de autenticación
  if (!user) {
    return <Redirect to="/auth" />;
  }
  
  // Si el usuario es admin, redirigir al panel de control
  if (user.role === "admin") {
    return <Redirect to="/dashboard" />;
  }
  
  // Para otros roles, redirigir a la página de perfil de usuario
  return <Redirect to="/perfil" />;
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <RootRedirect />
      </Route>
      <ProtectedRoute path="/dashboard" component={Dashboard} requiredModule="dashboard" />
      <ProtectedRoute path="/gobernanza" component={Governance} requiredModule="governance" />
      <ProtectedRoute path="/centro-cit/:id" component={CITCenterDetail} requiredModule="governance" />
      <ProtectedRoute path="/proyectos" component={Projects} requiredModule="projects" />
      <ProtectedRoute path="/territorio" component={Territory} requiredModule="territory" />
      <ProtectedRoute path="/eventos" component={Events} requiredModule="events" />
      <ProtectedRoute path="/evaluacion" component={Evaluation} requiredModule="evaluation" />
      <ProtectedRoute path="/documentos" component={Documents} requiredModule="documents" />
      <ProtectedRoute path="/soporte" component={Support} requiredModule="support" />
      <ProtectedRoute path="/soporte-admin" component={SupportAdmin} requiredModule="support" />
      <ProtectedRoute path="/acciones-cit" component={CitActions} requiredModule="evaluation" />
      <ProtectedRoute path="/encuestas" component={Surveys} requiredModule="evaluation" />
      <ProtectedRoute path="/encuestas-admin" component={SurveysAdmin} requiredModule="evaluation" />
      <ProtectedRoute path="/encuesta/:id" component={Survey} />
      <ProtectedRoute path="/encuesta-resultados/:id" component={SurveyResults} requiredModule="evaluation" />
      <ProtectedRoute path="/usuarios" component={UsersManagement} requiredModule="users/manage" />
      <ProtectedRoute path="/perfil" component={UserProfile} />
      <ProtectedRoute path="/evaluacion-cit" component={UserEvaluation} requiredModule="evaluation" />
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
