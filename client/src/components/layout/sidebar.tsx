import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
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
  ChevronRightIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useIsMobile } from "@/hooks/use-mobile";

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
  const isMobile = useIsMobile();
  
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
              <div className="bg-blue-600 rounded-md h-8 w-8 flex items-center justify-center shadow-sm">
                <MapIcon className="h-5 w-5 text-white" />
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
              
              <NavItem 
                href="/" 
                icon={<HomeIcon className="h-4 w-4" />} 
                label="Dashboard" 
                active={location === "/"} 
                onClick={onClose}
              />
              
              <NavItem 
                href="/gobernanza" 
                icon={<ScrollIcon className="h-4 w-4" />} 
                label="Gobernanza" 
                active={location === "/gobernanza"} 
                onClick={onClose}
              />
              
              <NavItem 
                href="/proyectos" 
                icon={<ClipboardListIcon className="h-4 w-4" />} 
                label="Proyectos" 
                active={location === "/proyectos"} 
                onClick={onClose}
                badge="2"
              />
              
              <NavItem 
                href="/territorio" 
                icon={<MapIcon className="h-4 w-4" />} 
                label="Territorio" 
                active={location === "/territorio"} 
                onClick={onClose}
              />
              
              <NavItem 
                href="/eventos" 
                icon={<CalendarIcon className="h-4 w-4" />} 
                label="Eventos" 
                active={location === "/eventos"} 
                onClick={onClose}
              />
              
              <NavItem 
                href="/evaluacion" 
                icon={<BarChart3Icon className="h-4 w-4" />} 
                label="Evaluación" 
                active={location === "/evaluacion"} 
                onClick={onClose}
              />
              
              <NavItem 
                href="/documentos" 
                icon={<FolderIcon className="h-4 w-4" />} 
                label="Documentos" 
                active={location === "/documentos"} 
                onClick={onClose}
              />
              
              <NavItem 
                href="/soporte" 
                icon={<HelpCircleIcon className="h-4 w-4" />} 
                label="Soporte" 
                active={location === "/soporte"} 
                onClick={onClose}
              />

              <div className="px-3 py-2 mt-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Configuración
              </div>
              
              <NavItem 
                href="#" 
                icon={<UserIcon className="h-4 w-4" />} 
                label="Perfil" 
                onClick={onClose}
              />
              
              <NavItem 
                href="#" 
                icon={<SettingsIcon className="h-4 w-4" />} 
                label="Ajustes" 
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
                  <p className="text-sm font-medium text-gray-900 truncate">{user.username}</p>
                  <p className="text-xs text-gray-500 truncate">Administrador</p>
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
