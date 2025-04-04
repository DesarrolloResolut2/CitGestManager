import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  MenuIcon, 
  BellIcon, 
  ChevronDownIcon 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type HeaderProps = {
  onToggleSidebar: () => void;
};

const getPageTitle = (path: string): string => {
  switch (path) {
    case "/":
      return "PANEL DE CONTROL";
    case "/gobernanza":
      return "RED CIT";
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
    <header className="bg-white shadow-sm">
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden mr-3 text-neutral-600" 
            onClick={onToggleSidebar}
          >
            <MenuIcon className="h-5 w-5" />
          </Button>
          <h2 className="text-lg font-heading font-medium">{pageTitle}</h2>
        </div>
        
        {user && (
          <div className="flex items-center space-x-4">
            <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <BellIcon className="h-5 w-5 text-neutral-600" />
                  <span className="absolute top-1 right-1 h-4 w-4 bg-destructive rounded-full text-white text-xs flex items-center justify-center">3</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuLabel>Notificaciones</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="p-3 cursor-pointer">
                  <div>
                    <p className="font-medium text-sm">Nuevo proyecto asignado</p>
                    <p className="text-xs text-muted-foreground">Has sido asignado al proyecto Centro Digital Comunitario</p>
                    <p className="text-xs text-muted-foreground mt-1">Hace 2 días</p>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem className="p-3 cursor-pointer">
                  <div>
                    <p className="font-medium text-sm">Evento próximo</p>
                    <p className="text-xs text-muted-foreground">El evento Foro de Innovación Rural comenzará mañana</p>
                    <p className="text-xs text-muted-foreground mt-1">Hace 1 día</p>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem className="p-3 cursor-pointer">
                  <div>
                    <p className="font-medium text-sm">Nuevo documento</p>
                    <p className="text-xs text-muted-foreground">Se ha añadido un nuevo documento: Normativa 2023</p>
                    <p className="text-xs text-muted-foreground mt-1">Hace 3 horas</p>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex justify-center py-2">
                  <Button variant="link" size="sm">Ver todas</Button>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2 h-8 hover:bg-neutral-100 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-white">
                      {user.fullName ? getInitials(user.fullName) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline-block font-medium">{user.fullName}</span>
                  <ChevronDownIcon className="h-4 w-4 text-neutral-600" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Mi cuenta</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Perfil</DropdownMenuItem>
                <DropdownMenuItem>Ajustes</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  Cerrar sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </header>
  );
}
