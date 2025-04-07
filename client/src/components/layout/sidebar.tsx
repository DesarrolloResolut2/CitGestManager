import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { 
  HomeIcon, 
  ScrollIcon, 
  ClipboardListIcon, 
  MapIcon, 
  CalendarIcon, 
  BarChart3Icon, 
  FolderIcon, 
  HelpCircleIcon,
  UserIcon,
  SettingsIcon,
  LogOutIcon,
  ChevronRightIcon,
  ShieldIcon,
  AlertTriangleIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useIsMobile } from "@/hooks/use-mobile";
import { UserRole } from "@/lib/protected-route";
// Importamos el logo de REDCIT
import RedCITLogo from "@/assets/redcit-logo.png";

type NavItemProps = {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  badge?: string | number;
};

// Corregimos el problema del anidamiento de <a> dentro de <a> usando div en lugar de <a>
const NavItem = ({ href, icon, label, active, onClick, badge }: NavItemProps) => {
  const [_, navigate] = useLocation();
  
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if(onClick) onClick();
    navigate(href);
  };
  
  return (
    <div
      className={cn(
        "flex items-center px-3 py-2 text-sm transition-colors cursor-pointer relative",
        active 
          ? "bg-blue-100 text-blue-700 font-medium"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      )}
      onClick={handleClick}
    >
      <span className={cn(
        "mr-3 flex items-center justify-center w-5 h-5",
        active ? "text-blue-700" : "text-gray-500"
      )}>
        {icon}
      </span>
      <span className="flex-1 font-medium">{label}</span>
      
      {badge && (
        <span className={cn(
          "text-xs font-medium rounded-full px-2 py-0.5 ml-2 min-w-[18px] text-center",
          active 
            ? "bg-blue-200 text-blue-800" 
            : "bg-gray-200 text-gray-700"
        )}>
          {badge}
        </span>
      )}
    </div>
  );
};

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { can, getRole } = usePermissions();
  const isMobile = useIsMobile();
  
  // Obtener el rol del usuario
  const userRole = getRole();
  
  // Mapeo de roles a etiquetas legibles
  const roleLabels: Record<UserRole, string> = {
    admin: "Administrador",
    manager: "Gerente",
    coordinator: "Coordinador",
    collaborator: "Colaborador",
    guest: "Invitado",
    user: "Usuario"
  };
  
  // Efecto para cerrar la barra lateral en dispositivos móviles cuando se cambia de página
  useEffect(() => {
    if (isMobile && isOpen) {
      onClose();
    }
  }, [location, isMobile, isOpen, onClose]);

  // Manejar cierre de sesión
  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <>
      {/* Overlay (solo visible en móvil cuando el sidebar está abierto) */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity z-40" 
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed lg:static z-30 h-full overflow-hidden transition-all duration-150",
          "bg-gray-50 border-r border-gray-200 w-64",
          isMobile 
            ? isOpen
              ? "transform-none" 
              : "transform -translate-x-full"
            : "transform-none"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header/Logo */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 flex items-center justify-center">
                <img src={RedCITLogo} alt="REDCIT Logo" className="h-10 w-auto object-contain" />
              </div>
              <div>
                <h1 className="font-sans font-semibold text-lg text-gray-900">CITGEST</h1>
                <p className="text-xs text-gray-500">Centros de Innovación Territorial</p>
              </div>
            </div>
          </div>

          {/* Contenido scrollable */}
          <div className="overflow-y-auto flex-1">
            {/* Menú principal */}
            <nav className="pt-4 pb-4 space-y-1">
              <div className="px-3 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Principal
              </div>
              
              {/* Panel de Control para admin o Mi Perfil para usuarios regulares */}
              {userRole === "admin" ? (
                <NavItem 
                  href="/" 
                  icon={<HomeIcon className="h-4 w-4" />} 
                  label="PANEL DE CONTROL" 
                  active={location === "/"} 
                  onClick={onClose}
                />
              ) : (
                <NavItem 
                  href="/perfil" 
                  icon={<UserIcon className="h-4 w-4" />} 
                  label="MI PERFIL" 
                  active={location === "/perfil"} 
                  onClick={onClose}
                />
              )}
              
              {/* RED CIT - solo administradores y gerentes */}
              {can("governance") && (
                <NavItem 
                  href="/gobernanza" 
                  icon={<ScrollIcon className="h-4 w-4" />} 
                  label="RED CIT" 
                  active={location === "/gobernanza"} 
                  onClick={onClose}
                />
              )}
              
              {/* Proyectos - admin, manager, coordinator, collaborator */}
              {can("projects") && (
                <NavItem 
                  href="/proyectos" 
                  icon={<ClipboardListIcon className="h-4 w-4" />} 
                  label="Proyectos" 
                  active={location === "/proyectos"} 
                  onClick={onClose}
                  badge="2"
                />
              )}
              
              {/* Territorio - todos excepto usuario básico */}
              {can("territory") && (
                <NavItem 
                  href="/territorio" 
                  icon={<MapIcon className="h-4 w-4" />} 
                  label="Territorio" 
                  active={location === "/territorio"} 
                  onClick={onClose}
                />
              )}
              
              {/* Eventos - accesible para todos los usuarios autenticados */}
              {can("events") && (
                <NavItem 
                  href="/eventos" 
                  icon={<CalendarIcon className="h-4 w-4" />} 
                  label="Eventos" 
                  active={location === "/eventos"} 
                  onClick={onClose}
                />
              )}
              
              {/* Evaluación - diferentes vistas para admin y usuarios normales */}
              {can("evaluation") && (
                <>
                  {userRole === "admin" ? (
                    // Panel de evaluación para admin
                    <NavItem 
                      href="/evaluacion" 
                      icon={<BarChart3Icon className="h-4 w-4" />} 
                      label="Evaluación" 
                      active={location === "/evaluacion"} 
                      onClick={onClose}
                    />
                  ) : (
                    // Panel de evaluación específico para usuarios del CIT
                    <NavItem 
                      href="/evaluacion-cit" 
                      icon={<BarChart3Icon className="h-4 w-4" />} 
                      label="Evaluación CIT" 
                      active={location === "/evaluacion-cit"} 
                      onClick={onClose}
                    />
                  )}
                  
                  {/* Subsecciones de Evaluación */}
                  <div className="pl-8">
                    <NavItem 
                      href="/encuestas" 
                      icon={<ClipboardListIcon className="h-3 w-3" />} 
                      label="Encuestas" 
                      active={location === "/encuestas"} 
                      onClick={onClose}
                    />
                    
                    {(userRole === "admin" || userRole === "manager" || userRole === "coordinator") && (
                      <NavItem 
                        href="/encuestas-admin" 
                        icon={<ClipboardListIcon className="h-3 w-3" />} 
                        label="Admin. Encuestas" 
                        active={location === "/encuestas-admin"} 
                        onClick={onClose}
                      />
                    )}
                    
                    <NavItem 
                      href="/acciones-cit" 
                      icon={<ClipboardListIcon className="h-3 w-3" />} 
                      label="Acciones CIT" 
                      active={location === "/acciones-cit"} 
                      onClick={onClose}
                    />
                  </div>
                </>
              )}
              
              {/* Documentos - accesible para todos los usuarios autenticados */}
              {can("documents") && (
                <NavItem 
                  href="/documentos" 
                  icon={<FolderIcon className="h-4 w-4" />} 
                  label="Documentos" 
                  active={location === "/documentos"} 
                  onClick={onClose}
                />
              )}
              
              {/* Soporte - solo para usuarios autenticados */}
              {can("support") && (
                <NavItem 
                  href="/soporte" 
                  icon={<HelpCircleIcon className="h-4 w-4" />} 
                  label="Soporte" 
                  active={location === "/soporte"} 
                  onClick={onClose}
                />
              )}

              {/* Mostrar sección de administración solo para admin y manager */}
              {(userRole === "admin" || userRole === "manager") && (
                <>
                  <div className="px-3 py-2 mt-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Administración
                  </div>
                  
                  <NavItem 
                    href="/usuarios" 
                    icon={<ShieldIcon className="h-4 w-4" />} 
                    label="Gestión de Usuarios" 
                    active={location === "/usuarios"} 
                    onClick={onClose}
                  />
                  
                  <NavItem 
                    href="#" 
                    icon={<SettingsIcon className="h-4 w-4" />} 
                    label="Configuración" 
                    onClick={onClose}
                  />
                </>
              )}
              
              <div className="px-3 py-2 mt-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Mi Cuenta
              </div>
              
              <NavItem 
                href="/perfil" 
                icon={<UserIcon className="h-4 w-4" />} 
                label="Perfil" 
                active={location === "/perfil"}
                onClick={onClose}
              />
            </nav>
          </div>
          
          {/* Footer / User section */}
          {user && (
            <div className="mt-auto border-t border-gray-200 p-4">
              <div className="flex items-center space-x-3">
                <Avatar className="h-8 w-8 border border-gray-200 shadow-sm">
                  <AvatarImage src="" alt={user.username} />
                  <AvatarFallback className="bg-blue-100 text-blue-700 font-medium">
                    {user.username.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{user.fullName || user.username}</p>
                  <p className="text-xs text-gray-500 truncate">
                    {userRole ? roleLabels[userRole as UserRole] : "Usuario"}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="h-8 w-8 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                  onClick={handleLogout}
                >
                  <LogOutIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
