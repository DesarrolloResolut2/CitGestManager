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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { 
  UserIcon, 
  BuildingIcon, 
  MapPinIcon, 
  MailIcon, 
  PhoneIcon, 
  InfoIcon 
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
            <p className="text-muted-foreground">Gestiona tu información personal y accede a los detalles de tu Centro CIT</p>
          </div>
          
          <Tabs defaultValue="center" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="center">Mi Centro CIT</TabsTrigger>
              <TabsTrigger value="personal">Información Personal</TabsTrigger>
            </TabsList>
            
            {/* Pestaña de Centro CIT */}
            <TabsContent value="center">
              {isLoadingCenter ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <Skeleton className="h-8 w-2/3" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </CardContent>
                </Card>
              ) : citCenter ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2">
                    <Card>
                      <CardHeader>
                        <CardTitle>{citCenter.name}</CardTitle>
                        <CardDescription>{citCenter.location}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-6">
                          {/* Equipo CIT */}
                          <Card className="border shadow-sm">
                            <CardHeader className="bg-blue-50 pb-3">
                              <CardTitle className="text-base flex items-center gap-2">
                                <UserIcon className="h-5 w-5 text-blue-600" />
                                <span>Equipo del Centro</span>
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                              <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                  <h4 className="text-sm font-medium text-muted-foreground">Total de miembros</h4>
                                  <Badge variant="outline" className="bg-blue-50 border-blue-200">
                                    {citCenter.teamSize || '0'} miembros
                                  </Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="flex items-center p-3 rounded-lg border bg-slate-50">
                                    <Avatar className="h-9 w-9 mr-3">
                                      <AvatarFallback className="bg-blue-500 text-white">DD</AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <p className="text-sm font-medium">Director CIT</p>
                                      <p className="text-xs text-muted-foreground">Gestión</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center p-3 rounded-lg border bg-slate-50">
                                    <Avatar className="h-9 w-9 mr-3">
                                      <AvatarFallback className="bg-green-500 text-white">TC</AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <p className="text-sm font-medium">Técnico</p>
                                      <p className="text-xs text-muted-foreground">Proyectos</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                          
                          {/* Alianzas */}
                          <Card className="border shadow-sm">
                            <CardHeader className="bg-purple-50 pb-3">
                              <CardTitle className="text-base flex items-center gap-2">
                                <BuildingIcon className="h-5 w-5 text-purple-600" />
                                <span>Alianzas Estratégicas</span>
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                              <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                  <h4 className="text-sm font-medium text-muted-foreground">Total de alianzas</h4>
                                  <Badge variant="outline" className="bg-purple-50 border-purple-200">
                                    {citCenter.allianceCount || '0'} instituciones
                                  </Badge>
                                </div>
                                <div className="grid grid-cols-1 gap-2">
                                  <div className="p-3 rounded-lg border bg-slate-50">
                                    <p className="text-sm font-medium">Universidades y centros de investigación</p>
                                    <p className="text-xs text-muted-foreground">Colaboración académica y técnica</p>
                                  </div>
                                  <div className="p-3 rounded-lg border bg-slate-50">
                                    <p className="text-sm font-medium">Empresas y asociaciones sectoriales</p>
                                    <p className="text-xs text-muted-foreground">Emprendimiento e innovación</p>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                          
                          {/* Líneas de trabajo */}
                          <Card className="border shadow-sm">
                            <CardHeader className="bg-amber-50 pb-3">
                              <CardTitle className="text-base flex items-center gap-2">
                                <InfoIcon className="h-5 w-5 text-amber-600" />
                                <span>Líneas de Trabajo</span>
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                              {citCenter.workLines ? (
                                <div className="flex flex-wrap gap-2">
                                  {citCenter.workLines.split(',').map((line, index) => (
                                    <Badge key={index} variant="outline" className="bg-amber-50 border-amber-200 text-amber-700">
                                      {line.trim()}
                                    </Badge>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-muted-foreground">No hay líneas de trabajo definidas</p>
                              )}
                            </CardContent>
                          </Card>
                        </div>
                        
                        <Separator />
                        
                        {/* Información general */}
                        <div>
                          {citCenter.mission && (
                            <div className="mb-4">
                              <h3 className="font-semibold mb-2">Misión</h3>
                              <p className="text-sm text-muted-foreground">{citCenter.mission}</p>
                            </div>
                          )}
                          
                          {citCenter.vision && (
                            <div className="mb-4">
                              <h3 className="font-semibold mb-2">Visión</h3>
                              <p className="text-sm text-muted-foreground">{citCenter.vision}</p>
                            </div>
                          )}
                          
                          {citCenter.objectives && (
                            <div>
                              <h3 className="font-semibold mb-2">Objetivos</h3>
                              <p className="text-sm text-muted-foreground">{citCenter.objectives}</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <div>
                    <Card>
                      <CardHeader>
                        <CardTitle>Información de Contacto</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-start gap-3">
                          <MapPinIcon className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <h3 className="font-medium">Ubicación</h3>
                            <p className="text-sm text-muted-foreground">{citCenter.location}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                          <MailIcon className="h-5 w-5 text-muted-foreground mt-0.5" />
                          <div>
                            <h3 className="font-medium">Correo electrónico</h3>
                            <p className="text-sm text-muted-foreground">{citCenter.contactEmail}</p>
                          </div>
                        </div>
                        
                        {citCenter.contactPhone && (
                          <div className="flex items-start gap-3">
                            <PhoneIcon className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div>
                              <h3 className="font-medium">Teléfono</h3>
                              <p className="text-sm text-muted-foreground">{citCenter.contactPhone}</p>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              ) : (
                <Card>
                  <CardContent className="py-6">
                    <div className="flex items-center justify-center flex-col text-center p-6">
                      <BuildingIcon className="h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium mb-2">No tienes un Centro CIT asignado</h3>
                      <p className="text-sm text-muted-foreground">
                        Tu cuenta no está vinculada a ningún Centro de Innovación Territorial.
                        Contacta con el administrador si crees que esto es un error.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            {/* Pestaña de información personal */}
            <TabsContent value="personal">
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
            </TabsContent>
          </Tabs>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}