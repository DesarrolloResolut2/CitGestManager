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
  LogOutIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

type NavItemProps = {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
};

const NavItem = ({ href, icon, label, active, onClick }: NavItemProps) => (
  <Link href={href}>
    <a
      className={cn(
        "flex items-center px-4 py-3 transition-colors hover:bg-neutral-700",
        active && "bg-primary text-white hover:bg-primary-dark"
      )}
      onClick={onClick}
    >
      <span className="mr-3">{icon}</span>
      <span>{label}</span>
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
          className="fixed inset-0 z-20 drawer-overlay" 
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside 
        className={cn(
          "sidebar fixed lg:static bg-sidebar text-sidebar-foreground w-64 h-full z-30 overflow-y-auto shadow-lg transition-transform",
          isMobile && !isOpen && "closed"
        )}
      >
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center space-x-3">
            <div className="bg-primary-dark rounded-full h-10 w-10 flex items-center justify-center">
              <MapIcon className="h-5 w-5 text-white" />
            </div>
            <h1 className="font-heading font-bold text-xl">CITGEST</h1>
          </div>
          <p className="text-xs text-neutral-400 mt-1">Centros de Innovación Territorial</p>
        </div>

        {/* Menú principal */}
        <nav className="pt-4">
          <div className="px-4 pb-2 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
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

          <div className="px-4 py-2 mt-6 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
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
          
          {user && (
            <Button 
              variant="ghost" 
              className="w-full flex items-center justify-start px-4 py-3 text-sidebar-foreground hover:bg-neutral-700 rounded-none" 
              onClick={handleLogout}
            >
              <LogOutIcon className="h-4 w-4 mr-3" />
              <span>Cerrar sesión</span>
            </Button>
          )}
        </nav>
      </aside>
    </>
  );
}
