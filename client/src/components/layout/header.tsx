import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  MenuIcon, 
  BellIcon, 
  HeartIcon,
  PlusSquareIcon,
  CompassIcon,
  HomeIcon,
  UserIcon,
  SettingsIcon,
  LogOutIcon,
  SearchIcon,
  MessagesSquareIcon,
  SaveIcon,
  BookmarkIcon,
  MoonIcon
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

// Importamos el logo de REDCIT
import RedCITLogo from "@/assets/redcit-logo.png";

type HeaderProps = {
  onToggleSidebar: () => void;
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
        "sticky top-0 z-30 w-full transition-all duration-200",
        scrolled 
          ? "bg-white shadow-sm border-b border-gray-100" 
          : "bg-white border-b border-gray-100"
      )}
    >
      <div className="max-w-screen-xl mx-auto px-4 py-2.5 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-4 lg:space-x-0">
          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden text-slate-900 hover:bg-slate-100 rounded-lg" 
            onClick={onToggleSidebar}
          >
            <MenuIcon className="h-6 w-6" />
          </Button>
          
          <div className="hidden md:block">
            <div className="flex items-center">
              <div className="font-bold text-2xl flex items-center text-black">
                <img src={RedCITLogo} alt="Logo" className="h-10 mr-2" />
                <span>CITGEST</span>
              </div>
            </div>
          </div>
          
          <div className="md:hidden flex items-center">
            <img src={RedCITLogo} alt="Logo" className="h-9" />
          </div>
        </div>

        {/* Barra de búsqueda - estilo Instagram */}
        <div className="hidden md:flex relative mx-auto max-w-xs w-full">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <SearchIcon className="h-4 w-4 text-gray-400" />
          </div>
          <Input 
            type="search" 
            placeholder="Buscar..." 
            className="pl-10 py-2 bg-gray-100 border-none rounded-lg focus:ring-0 w-full text-sm" 
          />
        </div>
        
        {/* Iconos de navegación */}
        {user && (
          <div className="flex items-center space-x-5">
            <div className="hidden md:flex items-center space-x-5">
              <Button variant="ghost" size="icon" className="hover:bg-transparent p-0 text-black">
                <HomeIcon className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-transparent p-0 text-black">
                <MessagesSquareIcon className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-transparent p-0 text-black">
                <PlusSquareIcon className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-transparent p-0 text-black">
                <CompassIcon className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="icon" className="hover:bg-transparent p-0 text-black relative">
                <HeartIcon className="h-6 w-6" />
                {/* Punto de notificación */}
                <span className="absolute top-0 right-0 h-2.5 w-2.5 bg-red-500 rounded-full"></span>
              </Button>
            </div>
            
            {/* Avatar del usuario */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="hover:bg-transparent p-0">
                  <Avatar className="h-8 w-8 border border-gray-300 ring-2 ring-offset-1 ring-gray-100 transition-transform duration-200 hover:scale-105">
                    <AvatarImage src="" alt={user.username} />
                    <AvatarFallback className="bg-gradient-to-tl from-purple-500 to-pink-500 text-white text-sm font-medium">
                      {user.fullName ? getInitials(user.fullName) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-0 overflow-hidden rounded-xl shadow-lg border border-gray-100">
                <div className="p-1.5">
                  <DropdownMenuItem className="rounded-lg cursor-pointer flex items-center gap-2 py-2 px-3 text-sm hover:bg-gray-50">
                    <UserIcon className="h-4 w-4" />
                    <span>Perfil</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem className="rounded-lg cursor-pointer flex items-center gap-2 py-2 px-3 text-sm hover:bg-gray-50">
                    <BookmarkIcon className="h-4 w-4" />
                    <span>Guardados</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem className="rounded-lg cursor-pointer flex items-center gap-2 py-2 px-3 text-sm hover:bg-gray-50">
                    <SettingsIcon className="h-4 w-4" />
                    <span>Configuración</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem className="rounded-lg cursor-pointer flex items-center gap-2 py-2 px-3 text-sm hover:bg-gray-50">
                    <MoonIcon className="h-4 w-4" />
                    <span>Cambiar apariencia</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator className="my-1.5" />
                  
                  <DropdownMenuItem 
                    onClick={handleLogout} 
                    className="rounded-lg cursor-pointer flex items-center gap-2 py-2 px-3 text-sm hover:bg-gray-50"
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
      
      {/* Barra de búsqueda móvil */}
      <div className="md:hidden px-4 pb-2.5">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <SearchIcon className="h-4 w-4 text-gray-400" />
          </div>
          <Input 
            type="search" 
            placeholder="Buscar..." 
            className="pl-10 py-2 bg-gray-100 border-none rounded-lg focus:ring-0 w-full text-sm" 
          />
        </div>
      </div>
    </header>
  );
}
