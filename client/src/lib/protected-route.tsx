import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

// Definir los roles disponibles en la aplicación
export type UserRole = "admin" | "manager" | "coordinator" | "collaborator" | "guest" | "user";

// Definir los permisos para cada módulo según el rol
export const ROLE_PERMISSIONS: Record<string, UserRole[]> = {
  // Páginas accesibles a todos los usuarios autenticados
  dashboard: ["admin", "manager", "coordinator", "collaborator", "guest", "user"],
  
  // Red CIT - accesible para todos los usuarios
  governance: ["admin", "manager", "coordinator", "collaborator", "guest", "user"],
  
  // Gestión de usuarios - solo administradores
  "users/manage": ["admin"],
  
  // Proyectos - accesible para todos los usuarios
  projects: ["admin", "manager", "coordinator", "collaborator", "guest", "user"],
  "projects/create": ["admin", "manager", "coordinator"],
  "projects/edit": ["admin", "manager", "coordinator"],
  "projects/delete": ["admin"],
  
  // Territorio - accesible para todos los usuarios
  territory: ["admin", "manager", "coordinator", "collaborator", "guest", "user"],
  "territory/manage": ["admin", "manager", "coordinator"],
  
  // Eventos - accesible para todos los usuarios autenticados
  events: ["admin", "manager", "coordinator", "collaborator", "guest", "user"],
  "events/create": ["admin", "manager", "coordinator"],
  "events/edit": ["admin", "manager", "coordinator"],
  "events/delete": ["admin"],
  
  // Evaluación - accesible para todos los usuarios
  evaluation: ["admin", "manager", "coordinator", "collaborator", "guest", "user"],
  
  // Documentos - accesible para todos los usuarios
  documents: ["admin", "manager", "coordinator", "collaborator", "guest", "user"],
  "documents/upload": ["admin", "manager", "coordinator"],
  "documents/delete": ["admin", "manager"],
  
  // Soporte - accesible para todos los usuarios autenticados
  support: ["admin", "manager", "coordinator", "collaborator", "guest", "user"],
};

// Función para comprobar si un usuario tiene permiso para acceder a un módulo
export function hasPermission(userRole: UserRole, module: string): boolean {
  const allowedRoles = ROLE_PERMISSIONS[module] || [];
  return allowedRoles.includes(userRole);
}

type ProtectedRouteProps = {
  path: string;
  component: () => React.JSX.Element;
  requiredModule?: string; // Módulo requerido para acceder a esta ruta
};

export function ProtectedRoute({
  path,
  component: Component,
  requiredModule,
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  // Mostrar loader mientras se verifica la autenticación
  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-neutral-600">Cargando...</span>
        </div>
      </Route>
    );
  }

  // Redirigir a la página de autenticación si el usuario no está autenticado
  if (!user) {
    return (
      <Route path={path}>
        <Redirect to="/auth" />
      </Route>
    );
  }

  // Si no se requiere un módulo específico, permitir el acceso
  if (!requiredModule) {
    return <Route path={path} component={Component} />;
  }

  // Verificar permisos del usuario para el módulo requerido
  const userRole = user.role as UserRole; // Cast del rol del usuario
  const hasAccess = hasPermission(userRole, requiredModule);

  // Si el usuario no tiene permiso, mostrar un mensaje de acceso denegado
  if (!hasAccess) {
    return (
      <Route path={path}>
        <div className="container mx-auto px-4 py-8">
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Acceso denegado</AlertTitle>
            <AlertDescription>
              No tienes permisos para acceder a esta sección. Si crees que esto es un error,
              contacta al administrador del sistema.
            </AlertDescription>
          </Alert>
          <div className="flex justify-center mt-4">
            <button
              onClick={() => window.history.back()}
              className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90"
            >
              Volver atrás
            </button>
          </div>
        </div>
      </Route>
    );
  }

  // Si el usuario tiene permisos, permitir el acceso
  return <Route path={path} component={Component} />;
}
