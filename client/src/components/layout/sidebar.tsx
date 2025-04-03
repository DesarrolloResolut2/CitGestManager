import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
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

const NavItem = ({ href, icon, label, active, onClick, badge }: NavItemProps) => (
  <Link href={href}>
    <a
      className={cn(
        "flex items-center px-4 py-3 text-sm transition-all relative rounded-lg mx-2 my-1",
        "hover:bg-sidebar-accent/20 group",
        active 
          ? "bg-sidebar-primary/80 text-sidebar-primary-foreground font-medium shadow-sm"
          : "text-sidebar-foreground/90"
      )}
      onClick={onClick}
    >
      <span className={cn(
        "mr-3 flex items-center justify-center w-6 h-6",
        active ? "text-sidebar-primary-foreground" : "text-sidebar-accent/70 group-hover:text-sidebar-accent"
      )}>
        {icon}
      </span>
      <span className="flex-1">{label}</span>
      
      {badge && (
        <span className={cn(
          "text-xs font-semibold rounded-full px-2 py-0.5 ml-2",
          active 
            ? "bg-white/20 text-white" 
            : "bg-sidebar-primary/20 text-sidebar-accent"
        )}>
          {badge}
        </span>
      )}
      
      {active && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-md"></span>
      )}
    </a>
  </Link>
);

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
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-20 animate-fade-in" 
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={cn(
          "fixed lg:static z-30 h-full overflow-hidden shadow-xl transition-all duration-300",
          "bg-sidebar text-sidebar-foreground w-72",
          isMobile 
            ? isOpen
              ? "transform-none animate-slide-in-right" 
              : "transform translate-x-[-100%]"
            : "transform-none"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header/Logo */}
          <div className="p-4 border-b border-sidebar-border/40">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-primary to-primary-dark rounded-xl h-10 w-10 flex items-center justify-center shadow-md">
                <MapIcon className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-heading font-bold text-xl text-white tracking-tight">CITGEST</h1>
                <p className="text-xs text-sidebar-accent/80">Centros de Innovación Territorial</p>
              </div>
            </div>
          </div>

          {/* Contenido scrollable */}
          <div className="overflow-y-auto flex-1">
            {/* Menú principal */}
            <nav className="pt-4 pb-4">
              <div className="px-4 pb-2 text-xs font-semibold text-sidebar-accent/60 uppercase tracking-wider">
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

              <div className="px-4 py-2 mt-4 text-xs font-semibold text-sidebar-accent/60 uppercase tracking-wider">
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
            <div className="mt-auto border-t border-sidebar-border/40 p-4">
              <div className="flex items-center p-2 rounded-lg hover:bg-sidebar-accent/10 transition-colors cursor-pointer">
                <Avatar className="h-10 w-10 mr-3 border-2 border-sidebar-accent/20">
                  <AvatarImage src="" alt={user.username} />
                  <AvatarFallback className="bg-primary/20 text-primary-foreground font-medium">
                    {user.username.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-sidebar-foreground truncate">{user.username}</p>
                  <p className="text-xs text-sidebar-accent/70 truncate">Administrador</p>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="h-8 w-8 rounded-full text-sidebar-accent hover:text-sidebar-foreground hover:bg-sidebar-accent/20"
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
