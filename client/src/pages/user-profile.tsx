import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/hooks/use-auth";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  UserIcon, 
  BuildingIcon, 
  MapPinIcon, 
  MailIcon, 
  PhoneIcon
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

// Componente principal del perfil de usuario
export default function UserProfile() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Interfaz para un Centro CIT
  interface CITCenter {
    id: number;
    name: string;
    mission?: string | null;
    vision?: string | null;
    objectives?: string | null;
    location: string;
    contactEmail: string;
    contactPhone?: string | null;
    latitude?: string | null;
    longitude?: string | null;
    demographicData?: any | null;
    economicData?: any | null;
    infrastructureData?: any | null;
    associativeData?: any | null;
    workLines?: string | null;
    allianceCount?: number | null;
    teamSize?: number | null;
    status?: string | null;
    createdAt: string;
  }

  // Obtener información del centro CIT al que pertenece el usuario
  const { data: citCenter, isLoading: isLoadingCenter } = useQuery<CITCenter>({
    queryKey: ["/api/cit-centers", user?.citCenterId],
    // Solo realizar la consulta si el usuario tiene un centro CIT asignado
    enabled: !!user?.citCenterId,
  });
  
  // Iniciales para el avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  // Mapa de roles a etiquetas legibles y colores
  const roleLabels: Record<string, { label: string, color: string }> = {
    admin: { label: "Administrador", color: "bg-red-100 text-red-800" },
    manager: { label: "Gerente", color: "bg-blue-100 text-blue-800" },
    coordinator: { label: "Coordinador", color: "bg-green-100 text-green-800" },
    collaborator: { label: "Colaborador", color: "bg-yellow-100 text-yellow-800" },
    guest: { label: "Invitado", color: "bg-purple-100 text-purple-800" },
    user: { label: "Usuario", color: "bg-gray-100 text-gray-800" }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Mi Perfil</h1>
            <p className="text-muted-foreground">Gestiona tu información personal</p>
          </div>
          
          {/* Información personal */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center">
                    <Avatar className="h-24 w-24 mb-4">
                      <AvatarFallback className="text-xl bg-primary text-white">
                        {user?.fullName ? getInitials(user.fullName) : 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <h2 className="text-xl font-bold">{user?.fullName}</h2>
                    <p className="text-sm text-muted-foreground mb-2">{user?.email}</p>
                    {user?.role && (
                      <Badge className={roleLabels[user.role]?.color || "bg-gray-100"}>
                        {roleLabels[user.role]?.label || "Usuario"}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Detalles de la Cuenta</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Nombre completo</div>
                      <div className="font-medium">{user?.fullName}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Nombre de usuario</div>
                      <div className="font-medium">{user?.username}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Correo electrónico</div>
                      <div className="font-medium">{user?.email}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Rol en la plataforma</div>
                      <div className="font-medium">{user?.role && roleLabels[user.role]?.label}</div>
                    </div>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Centro CIT asignado</div>
                    <div className="font-medium">
                      {isLoadingCenter ? (
                        <Skeleton className="h-5 w-32" />
                      ) : citCenter ? (
                        citCenter.name
                      ) : (
                        "No asignado"
                      )}
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full">
                    Cambiar Contraseña
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}