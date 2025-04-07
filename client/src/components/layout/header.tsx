import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  MenuIcon, 
  BellIcon, 
  ChevronDownIcon,
  UserIcon,
  SettingsIcon,
  LogOutIcon,
  SearchIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type HeaderProps = {
  onToggleSidebar: () => void;
};

const getPageTitle = (path: string): string => {
  switch (path) {
    case "/":
      return "Panel de Control";
    case "/gobernanza":
      return "Red CIT";
    case "/proyectos":
      return "Proyectos";
    case "/territorio":
      return "Territorio";
    case "/eventos":
      return "Eventos";
    case "/evaluacion":
      return "Evaluación y Monitoreo";
    case "/documentos":
      return "Documentos";
    case "/soporte":
      return "Soporte";
    default:
      return "CITGEST";
  }
};

export function Header({ onToggleSidebar }: HeaderProps) {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  // Detectar scroll para cambiar visual del header
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const pageTitle = getPageTitle(location);
  
  // Función para obtener iniciales del nombre completo
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  const handleLogout = () => {
    logoutMutation.mutate();
  };
  
  return (
    <header 
      className={cn(
        "sticky top-0 z-30 w-full transition-all duration-200 backdrop-blur-md",
        scrolled 
          ? "bg-white/90 shadow-md" 
          : "bg-white/80 border-b border-slate-200/70"
      )}
    >
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden text-slate-700 hover:bg-slate-100" 
            onClick={onToggleSidebar}
          >
            <MenuIcon className="h-5 w-5" />
          </Button>
          
          <div className="flex items-center">
            <h2 className="text-xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
              {pageTitle}
            </h2>
          </div>
          
          <div className="hidden md:flex ml-6 relative max-w-md">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <SearchIcon className="h-4 w-4 text-slate-400" />
            </div>
            <Input 
              type="search" 
              placeholder="Buscar en la plataforma..." 
              className="pl-10 py-2 bg-slate-50 border-slate-200 focus:bg-white focus:border-primary/60 transition-all w-full md:w-60 lg:w-80 text-sm" 
            />
          </div>
        </div>
        
        {user && (
          <div className="flex items-center space-x-2 md:space-x-4">
            <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative hover:bg-slate-100 text-slate-700">
                  <BellIcon className="h-5 w-5" />
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-red-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center shadow-sm">3</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-0 overflow-hidden rounded-xl border-slate-200 shadow-lg">
                <div className="bg-gradient-to-r from-primary/90 to-primary/70 p-4 text-white">
                  <h4 className="font-bold">Notificaciones</h4>
                  <p className="text-xs text-white/80">Tienes 3 notificaciones sin leer</p>
                </div>
                
                <div className="max-h-[400px] overflow-auto">
                  <div className="p-3 cursor-pointer hover:bg-slate-50 border-b border-slate-100">
                    <div className="flex gap-3 items-start">
                      <div className="bg-blue-100 rounded-full p-2 mt-1">
                        <div className="h-6 w-6 flex items-center justify-center text-primary">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                          </svg>
                        </div>
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">Nuevo proyecto asignado</p>
                        <p className="text-sm text-slate-600">Has sido asignado al proyecto Centro Digital Comunitario</p>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <span className="inline-block h-2 w-2 rounded-full bg-blue-500"></span>
                          Hace 2 días
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-3 cursor-pointer hover:bg-slate-50 border-b border-slate-100">
                    <div className="flex gap-3 items-start">
                      <div className="bg-green-100 rounded-full p-2 mt-1">
                        <div className="h-6 w-6 flex items-center justify-center text-green-600">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-5 w-5">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                          </svg>
                        </div>
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">Evento próximo</p>
                        <p className="text-sm text-slate-600">El evento Foro de Innovación Rural comenzará mañana</p>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <span className="inline-block h-2 w-2 rounded-full bg-green-500"></span>
                          Hace 1 día
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-3 cursor-pointer hover:bg-slate-50">
                    <div className="flex gap-3 items-start">
                      <div className="bg-amber-100 rounded-full p-2 mt-1">
                        <div className="h-6 w-6 flex items-center justify-center text-amber-600">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                          </svg>
                        </div>
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">Nuevo documento</p>
                        <p className="text-sm text-slate-600">Se ha añadido un nuevo documento: Normativa 2023</p>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <span className="inline-block h-2 w-2 rounded-full bg-amber-500"></span>
                          Hace 3 horas
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="p-2 bg-slate-50 border-t border-slate-200">
                  <Button variant="ghost" size="sm" className="w-full text-primary hover:text-primary hover:bg-slate-100">
                    Ver todas las notificaciones
                  </Button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2 hover:bg-slate-100 rounded-full px-3 h-10">
                  <Avatar className="h-8 w-8 border-2 border-white shadow-sm transition-transform duration-200 hover:scale-105">
                    <AvatarImage src="" alt={user.username} />
                    <AvatarFallback className="bg-gradient-to-br from-primary to-blue-600 text-white text-sm font-bold">
                      {user.fullName ? getInitials(user.fullName) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-medium text-slate-800">{user.fullName}</p>
                    <p className="text-xs text-slate-500 -mt-0.5">{user.email}</p>
                  </div>
                  <ChevronDownIcon className="h-4 w-4 text-slate-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-0 overflow-hidden rounded-lg shadow-lg">
                <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 border-b border-slate-200">
                  <p className="font-bold text-slate-900">{user.fullName}</p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                </div>
                
                <div className="p-2">
                  <DropdownMenuItem className="rounded-md cursor-pointer flex items-center gap-2 py-2.5 px-3 text-sm hover:bg-slate-100">
                    <UserIcon className="h-4 w-4 text-slate-500" />
                    <span>Mi Perfil</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem className="rounded-md cursor-pointer flex items-center gap-2 py-2.5 px-3 text-sm hover:bg-slate-100">
                    <SettingsIcon className="h-4 w-4 text-slate-500" />
                    <span>Ajustes</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator className="my-1" />
                  
                  <DropdownMenuItem 
                    onClick={handleLogout} 
                    className="rounded-md cursor-pointer flex items-center gap-2 py-2.5 px-3 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOutIcon className="h-4 w-4" />
                    <span>Cerrar sesión</span>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </header>
  );
}
