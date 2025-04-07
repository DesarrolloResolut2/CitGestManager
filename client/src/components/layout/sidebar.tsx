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
  FileTextIcon, 
  HelpCircleIcon,
  UserIcon,
  SettingsIcon,
  LogOutIcon,
  ChevronRightIcon,
  ShieldAlertIcon,
  AlertTriangleIcon,
  FileIcon,
  LayoutDashboardIcon,
  UsersIcon,
  CheckCircleIcon,
  InboxIcon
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
  isSubItem?: boolean;
};

// Corregimos el problema del anidamiento de <a> dentro de <a> usando div en lugar de <a>
const NavItem = ({ href, icon, label, active, onClick, badge, isSubItem = false }: NavItemProps) => {
  const [_, navigate] = useLocation();
  
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if(onClick) onClick();
    navigate(href);
  };
  
  return (
    <div
      className={cn(
        "group flex items-center px-3 py-2 text-sm transition-all rounded-lg cursor-pointer relative mb-1",
        isSubItem ? "ml-6 pl-4" : "",
        active 
          ? "bg-primary/10 text-primary font-medium"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      )}
      onClick={handleClick}
    >
      <div className={cn(
        "mr-3 flex items-center justify-center w-5 h-5 transition-transform duration-200 group-hover:scale-110",
        active ? "text-primary" : "text-slate-500"
      )}>
        {icon}
      </div>
      <span className="flex-1 font-medium">{label}</span>
      
      {badge && (
        <span className={cn(
          "text-xs font-bold rounded-full px-2 py-0.5 ml-2 min-w-[20px] text-center transition-all duration-200",
          active 
            ? "bg-primary text-white" 
            : "bg-slate-200 text-slate-700 group-hover:bg-primary/60 group-hover:text-white"
        )}>
          {badge}
        </span>
      )}
      
      {!isSubItem && (
        <span className={cn(
          "absolute left-0 top-1/2 transform -translate-y-1/2 w-1 rounded-r-full transition-all duration-200",
          active ? "bg-primary h-5/6" : "h-0 group-hover:h-1/3 group-hover:bg-primary/40"
        )} />
      )}
    </div>
  );
};

// Componente para agrupar elementos de navegación secundarios
const NavGroup = ({ 
  title, 
  children 
}: { 
  title: string, 
  children: React.ReactNode 
}) => {
  return (
    <>
      <div className="px-3 py-2 mt-4 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
        <span className="mr-2 bg-gradient-to-r from-primary/20 to-transparent h-px flex-grow" />
        {title}
      </div>
      {children}
    </>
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
      {/* Overlay con efecto blur (solo visible en móvil cuando el sidebar está abierto) */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm transition-opacity z-40" 
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed lg:static z-50 h-full overflow-hidden transition-all duration-300 ease-in-out",
          "bg-white border-r border-slate-200 w-72 shadow-lg lg:shadow-none",
          isMobile 
            ? isOpen
              ? "translate-x-0" 
              : "-translate-x-full"
            : "translate-x-0"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header/Logo con gradiente sutil */}
          <div className="p-5 bg-gradient-to-b from-slate-50 to-white border-b border-slate-200">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 flex items-center justify-center bg-white rounded-xl shadow-sm p-1.5 border border-slate-100">
                <img 
                  src={RedCITLogo} 
                  alt="REDCIT Logo" 
                  className="h-full w-auto object-contain transition-transform duration-300 hover:scale-105" 
                />
              </div>
              <div>
                <h1 className="font-bold text-lg text-slate-800 bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
                  CITGEST
                </h1>
                <p className="text-xs text-slate-500">Centros de Innovación Territorial</p>
              </div>
            </div>
          </div>

          {/* Contenido scrollable con efecto de desvanecimiento en los bordes */}
          <div className="overflow-y-auto flex-1 pb-4 scrollbar-hide">
            {/* Menú principal */}
            <div className="px-3 pt-5 pb-2">
              <p className="text-xs font-medium text-slate-400 px-3 mb-2">MENÚ PRINCIPAL</p>
              
              {/* Panel de Control para admin o Mi Perfil para usuarios regulares */}
              {userRole === "admin" ? (
                <NavItem 
                  href="/dashboard" 
                  icon={<LayoutDashboardIcon className="h-4 w-4" />} 
                  label="Panel de Control" 
                  active={location === "/dashboard" || location === "/"} 
                  onClick={onClose}
                />
              ) : (
                <NavItem 
                  href="/perfil" 
                  icon={<UserIcon className="h-4 w-4" />} 
                  label="Mi Perfil" 
                  active={location === "/perfil" || location === "/"} 
                  onClick={onClose}
                />
              )}
              
              {/* RED CIT - accesible para todos */}
              <NavItem 
                href="/gobernanza" 
                icon={<UsersIcon className="h-4 w-4" />} 
                label="Red CIT" 
                active={location === "/gobernanza"} 
                onClick={onClose}
              />
              
              {/* Proyectos - admin, manager, coordinator, collaborator */}
              {can("projects") && (
                <NavItem 
                  href="/proyectos" 
                  icon={<CheckCircleIcon className="h-4 w-4" />} 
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
                      active={location === "/evaluacion" || 
                        location === "/encuestas" || 
                        location === "/encuestas-admin" || 
                        location === "/acciones-cit"} 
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
                  <div>
                    <NavItem 
                      href="/encuestas" 
                      icon={<ClipboardListIcon className="h-3.5 w-3.5" />} 
                      label="Encuestas" 
                      active={location === "/encuestas"} 
                      onClick={onClose}
                      isSubItem
                    />
                    
                    {(userRole === "admin" || userRole === "manager" || userRole === "coordinator") && (
                      <NavItem 
                        href="/encuestas-admin" 
                        icon={<ScrollIcon className="h-3.5 w-3.5" />} 
                        label="Admin. Encuestas" 
                        active={location === "/encuestas-admin"} 
                        onClick={onClose}
                        isSubItem
                      />
                    )}
                    
                    <NavItem 
                      href="/acciones-cit" 
                      icon={<CheckCircleIcon className="h-3.5 w-3.5" />} 
                      label="Acciones CIT" 
                      active={location === "/acciones-cit"} 
                      onClick={onClose}
                      isSubItem
                    />
                  </div>
                </>
              )}
              
              {/* Documentos - accesible para todos los usuarios autenticados */}
              {can("documents") && (
                <NavItem 
                  href="/documentos" 
                  icon={<FileTextIcon className="h-4 w-4" />} 
                  label="Documentos" 
                  active={location === "/documentos"} 
                  onClick={onClose}
                />
              )}
              
              {/* Soporte - solo para usuarios autenticados */}
              {can("support") && (
                <NavItem 
                  href="/soporte" 
                  icon={<InboxIcon className="h-4 w-4" />} 
                  label="Soporte" 
                  active={location === "/soporte"} 
                  onClick={onClose}
                />
              )}

              {/* Mostrar sección de administración solo para admin y manager */}
              {(userRole === "admin" || userRole === "manager") && (
                <NavGroup title="Administración">
                  <NavItem 
                    href="/usuarios" 
                    icon={<ShieldAlertIcon className="h-4 w-4" />} 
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
                </NavGroup>
              )}
              
              <NavGroup title="Mi Cuenta">
                <NavItem 
                  href="/perfil" 
                  icon={<UserIcon className="h-4 w-4" />} 
                  label="Perfil" 
                  active={location === "/perfil"}
                  onClick={onClose}
                />
              </NavGroup>
            </div>
          </div>
          
          {/* Footer / User section con gradiente sutil */}
          {user && (
            <div className="mt-auto border-t border-slate-200 bg-gradient-to-t from-slate-50 to-white p-4">
              <div className="flex items-center space-x-3">
                <Avatar className="h-10 w-10 border-2 border-white shadow-sm transition-all duration-200 hover:shadow-md">
                  <AvatarImage src="" alt={user.username} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-blue-600 text-white font-medium">
                    {user.username.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{user.fullName || user.username}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {userRole ? roleLabels[userRole as UserRole] : "Usuario"}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="h-9 w-9 rounded-full text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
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
