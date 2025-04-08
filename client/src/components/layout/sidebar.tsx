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
  UserIcon,
  SettingsIcon,
  LogOutIcon,
  TrendingUpIcon,
  MenuIcon,
  UsersIcon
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
  label?: string;
  active?: boolean;
  onClick?: () => void;
  badge?: string | number;
  expanded?: boolean;
};

// Componente NavItem estilo Instagram
const NavItem = ({ href, icon, label, active, onClick, badge, expanded = true }: NavItemProps) => {
  const [_, navigate] = useLocation();
  
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if(onClick) onClick();
    navigate(href);
  };
  
  return (
    <div
      className={cn(
        "group flex items-center transition-all duration-200 cursor-pointer relative py-3 my-1",
        expanded ? "px-4 rounded-lg" : "px-0 justify-center",
        active 
          ? "font-medium" 
          : "text-gray-600 hover:text-gray-900"
      )}
      onClick={handleClick}
    >
      <div className={cn(
        "flex items-center justify-center transition-transform duration-200",
        expanded ? "w-6 h-6 mr-4" : "w-6 h-6",
        active ? "text-black scale-110" : "text-gray-500 group-hover:scale-110"
      )}>
        {icon}
      </div>
      
      {expanded && label && (
        <span className={cn(
          "flex-1 text-base",
          active ? "font-semibold" : ""
        )}>
          {label}
        </span>
      )}
      
      {badge && expanded && (
        <span className="ml-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 min-w-[20px] flex items-center justify-center px-1">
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
  const [expanded, setExpanded] = useState(true);
  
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

  // Función para obtener iniciales del nombre
  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <>
      {/* Overlay (solo visible en móvil) */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 transition-opacity z-40" 
          onClick={onClose}
        />
      )}
      
      {/* Sidebar estilo Instagram */}
      <aside 
        className={cn(
          "fixed lg:static z-50 h-full transition-all duration-300 border-r border-gray-200",
          expanded ? "w-[240px]" : "w-[72px]",
          isMobile 
            ? isOpen
              ? "translate-x-0" 
              : "-translate-x-full"
            : "translate-x-0"
        )}
      >
        <div className="flex flex-col h-full bg-white py-8 px-2">
          {/* Logo */}
          <div className={cn(
            "mb-8 flex items-center", 
            expanded ? "px-4 justify-start" : "justify-center"
          )}>
            {expanded ? (
              <div className="font-bold text-xl flex items-center text-black">
                <img src={RedCITLogo} alt="Logo" className="h-8 mr-2" />
                <span>CITGEST</span>
              </div>
            ) : (
              <img src={RedCITLogo} alt="Logo" className="h-8" />
            )}
          </div>

          {/* Menú principal */}
          <div className="flex-1 overflow-y-auto scrollbar-hide">
            <NavItem 
              href="/dashboard" 
              icon={<HomeIcon className="h-6 w-6" />} 
              label="Inicio" 
              active={location === "/dashboard" || location === "/"} 
              onClick={onClose}
              expanded={expanded}
            />
            
            {/* Navegación original de CITGEST */}
            {can("governance") && (
              <NavItem 
                href="/governance" 
                icon={<ScrollIcon className="h-6 w-6" />} 
                label="REDCIT" 
                active={location === "/governance"} 
                onClick={onClose}
                expanded={expanded}
              />
            )}
            
            {can("projects") && (
              <NavItem 
                href="/proyectos" 
                icon={<TrendingUpIcon className="h-6 w-6" />} 
                label="Proyectos" 
                active={location === "/proyectos"} 
                onClick={onClose}
                expanded={expanded}
              />
            )}
            
            {can("territory") && (
              <NavItem 
                href="/territorio" 
                icon={<MapIcon className="h-6 w-6" />} 
                label="Territorio" 
                active={location === "/territorio"} 
                onClick={onClose}
                expanded={expanded}
              />
            )}
            
            {can("events") && (
              <NavItem 
                href="/eventos" 
                icon={<CalendarIcon className="h-6 w-6" />} 
                label="Eventos" 
                active={location === "/eventos"} 
                onClick={onClose}
                expanded={expanded}
              />
            )}
            
            {can("evaluation") && (
              <NavItem 
                href="/evaluation" 
                icon={<BarChart3Icon className="h-6 w-6" />} 
                label="Evaluación" 
                active={location === "/evaluation"} 
                onClick={onClose}
                expanded={expanded}
              />
            )}
            
            {can("documents") && (
              <NavItem 
                href="/documentos" 
                icon={<FileTextIcon className="h-6 w-6" />} 
                label="Documentos" 
                active={location === "/documentos"} 
                onClick={onClose}
                expanded={expanded}
              />
            )}
            
            {can("support") && (
              <NavItem 
                href="/support" 
                icon={<ClipboardListIcon className="h-6 w-6" />} 
                label="Soporte" 
                active={location === "/support"} 
                onClick={onClose}
                expanded={expanded}
              />
            )}
            
            {/* Gestión de usuarios - solo para administradores */}
            {userRole === 'admin' && (
              <NavItem 
                href="/usuarios" 
                icon={<UsersIcon className="h-6 w-6" />} 
                label="Gestión de Usuarios" 
                active={location === "/usuarios"}
                onClick={onClose}
                expanded={expanded}
              />
            )}
            
            {/* Perfil */}
            <NavItem 
              href="/perfil" 
              icon={
                <Avatar className="h-6 w-6 border border-gray-300">
                  <AvatarImage src="" alt={user?.username || 'User'} />
                  <AvatarFallback className="bg-gradient-to-tl from-purple-500 to-pink-500 text-white text-xs font-medium">
                    {user?.fullName ? getInitials(user.fullName) : 'U'}
                  </AvatarFallback>
                </Avatar>
              } 
              label="Perfil" 
              active={location === "/perfil"} 
              onClick={onClose}
              expanded={expanded}
            />
          </div>

          {/* Footer - Toggle para expandir/colapsar */}
          <div className="mt-auto">
            <NavItem 
              href="#" 
              icon={<MenuIcon className="h-6 w-6" />} 
              label={expanded ? "Cerrar" : ""}
              active={false}
              onClick={() => setExpanded(!expanded)}
              expanded={expanded}
            />
            
            {/* Botón de cierre de sesión */}
            <NavItem 
              href="#" 
              icon={<LogOutIcon className="h-6 w-6" />} 
              label="Cerrar sesión" 
              active={false}
              onClick={handleLogout}
              expanded={expanded}
            />
          </div>
        </div>
      </aside>
    </>
  );
}
