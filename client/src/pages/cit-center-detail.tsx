import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { 
  type CITCenter, 
  type CITCenterTeamMember, 
  type CITCenterAlliance, 
  type CITCenterWorkLine 
} from "@shared/schema";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  MapPinIcon, 
  PhoneIcon, 
  MailIcon, 
  BuildingIcon,
  UsersIcon,
  LightbulbIcon,
  TargetIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  FileTextIcon,
  NetworkIcon,
  UserIcon,
  BookOpenIcon,
  Clock8Icon,
  GlobeIcon
} from "lucide-react";

export default function CITCenterDetail() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [match, params] = useRoute("/centro-cit/:id");
  const centerId = params?.id ? parseInt(params.id) : null;
  
  // Consulta para obtener detalles del centro CIT
  const { data: centerDetails, isLoading: loadingCenter } = useQuery<CITCenter>({
    queryKey: ["/api/cit-centers", centerId],
    enabled: centerId !== null,
  });

  // Consulta para obtener miembros del equipo
  const { data: teamMembers, isLoading: loadingTeam } = useQuery<CITCenterTeamMember[]>({
    queryKey: ["/api/cit-centers", centerId, "team-members"],
    enabled: centerId !== null,
  });

  // Consulta para obtener alianzas
  const { data: alliances, isLoading: loadingAlliances } = useQuery<CITCenterAlliance[]>({
    queryKey: ["/api/cit-centers", centerId, "alliances"],
    enabled: centerId !== null,
  });

  // Consulta para obtener líneas de trabajo
  const { data: workLines, isLoading: loadingWorkLines } = useQuery<CITCenterWorkLine[]>({
    queryKey: ["/api/cit-centers", centerId, "work-lines"],
    enabled: centerId !== null,
  });
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Si no tenemos ID válido, mostrar mensaje de error
  if (!centerId) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 flex flex-col overflow-y-auto bg-background">
          <Header onToggleSidebar={toggleSidebar} />
          
          <div className="flex items-center justify-center flex-1">
            <Card className="max-w-md w-full">
              <CardHeader>
                <CardTitle>Centro CIT no encontrado</CardTitle>
                <CardDescription>No se pudo cargar la información del centro solicitado</CardDescription>
              </CardHeader>
              <CardFooter className="flex justify-center">
                <Link href="/gobernanza">
                  <Button className="flex items-center gap-2">
                    <ArrowLeftIcon className="h-4 w-4" />
                    Volver a la RED CIT
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  // Asegurar que los datos tienen el formato correcto para TypeScript
  const typedCenterDetails = centerDetails as CITCenter & {
    demographicData?: Record<string, any>;
    economicData?: Record<string, any>;
    infrastructureData?: Record<string, any>;
    associativeData?: Record<string, any>;
  };
  const typedTeamMembers = teamMembers as CITCenterTeamMember[];
  const typedAlliances = alliances as CITCenterAlliance[];
  const typedWorkLines = workLines as CITCenterWorkLine[];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          {/* Botón de volver */}
          <div className="mb-4">
            <Link href="/gobernanza">
              <Button variant="ghost" className="gap-1 text-neutral-600 hover:text-primary">
                <ArrowLeftIcon className="h-4 w-4" />
                Volver a RED CIT
              </Button>
            </Link>
          </div>
          
          {loadingCenter ? (
            // Skeleton para carga
            <Card className="card-shadow">
              <CardHeader>
                <Skeleton className="h-8 w-64 mb-2" />
                <Skeleton className="h-5 w-48" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-36 w-full" />
              </CardContent>
            </Card>
          ) : typedCenterDetails ? (
            <>
              {/* Encabezado principal del centro CIT */}
              <Card className="card-shadow mb-6">
                <CardHeader className="bg-primary/5 border-b border-primary/10">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-2xl">
                        <BuildingIcon className="h-6 w-6 text-primary" />
                        {typedCenterDetails.name}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1 text-base">
                        <MapPinIcon className="h-4 w-4" />
                        {typedCenterDetails.location}
                      </CardDescription>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                        {typedCenterDetails.teamSize} miembros
                      </Badge>
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                        {typedCenterDetails.allianceCount} alianzas
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-sm">
                    <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                      {typedCenterDetails.contactEmail && (
                        <div className="flex items-center col-span-2 md:col-span-1">
                          <MailIcon className="h-4 w-4 mr-2 text-neutral-500" />
                          <span>{typedCenterDetails.contactEmail}</span>
                        </div>
                      )}
                      
                      {typedCenterDetails.contactPhone && (
                        <div className="flex items-center col-span-2 md:col-span-1">
                          <PhoneIcon className="h-4 w-4 mr-2 text-neutral-500" />
                          <span>{typedCenterDetails.contactPhone}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center text-xs text-neutral-500">
                      <Clock8Icon className="h-3.5 w-3.5 mr-1" />
                      <span>Estado: {typedCenterDetails.status === 'active' ? 'Activo' : typedCenterDetails.status}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Pestañas con información detallada */}
              <Tabs defaultValue="descripcion" className="w-full">
                <TabsList className="mb-6">
                  <TabsTrigger value="descripcion">Descripción</TabsTrigger>
                  <TabsTrigger value="equipo">Equipo</TabsTrigger>
                  <TabsTrigger value="alianzas">Alianzas</TabsTrigger>
                  <TabsTrigger value="lineas-trabajo">Líneas de trabajo</TabsTrigger>
                  <TabsTrigger value="estadisticas">Estadísticas</TabsTrigger>
                </TabsList>
                
                {/* Pestaña de descripción */}
                <TabsContent value="descripcion">
                  <Card className="card-shadow">
                    <CardHeader>
                      <CardTitle className="text-xl">Acerca del centro</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div>
                        <h3 className="text-lg font-medium mb-2 flex items-center gap-2 text-primary">
                          <TargetIcon className="h-5 w-5" />
                          Misión
                        </h3>
                        <p className="text-neutral-700">
                          {typedCenterDetails.mission || "No se ha definido la misión de este centro."}
                        </p>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-medium mb-2 flex items-center gap-2 text-primary">
                          <GlobeIcon className="h-5 w-5" />
                          Visión
                        </h3>
                        <p className="text-neutral-700">
                          {typedCenterDetails.vision || "No se ha definido la visión de este centro."}
                        </p>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-medium mb-2 flex items-center gap-2 text-primary">
                          <LightbulbIcon className="h-5 w-5" />
                          Objetivos
                        </h3>
                        <p className="text-neutral-700">
                          {typedCenterDetails.objectives || "No se han definido objetivos para este centro."}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                
                {/* Pestaña de equipo */}
                <TabsContent value="equipo">
                  <Card className="card-shadow">
                    <CardHeader>
                      <CardTitle className="text-xl">Equipo de trabajo</CardTitle>
                      <CardDescription>
                        {typedCenterDetails.teamSize 
                          ? `${typedCenterDetails.teamSize} personas trabajan en ${typedCenterDetails.name}`
                          : "No hay información disponible sobre el equipo de este centro."}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {loadingTeam ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {[...Array(2)].map((_, index) => (
                            <div key={index} className="flex items-start p-3 border rounded-lg">
                              <Skeleton className="h-12 w-12 rounded-full mr-3" />
                              <div className="flex-1">
                                <Skeleton className="h-5 w-40 mb-1" />
                                <Skeleton className="h-4 w-24 mb-2" />
                                <Skeleton className="h-16 w-full" />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : teamMembers && teamMembers.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {teamMembers.map((member) => (
                            <div key={member.id} className="flex items-start p-3 border border-neutral-200 rounded-lg hover:border-primary/30 hover:bg-primary/5 transition-colors">
                              <Avatar className="h-12 w-12 mr-3 border border-neutral-200">
                                {member.imagePath ? (
                                  <AvatarImage src={member.imagePath} alt={member.name} />
                                ) : (
                                  <AvatarFallback>
                                    {member.name.substring(0, 2).toUpperCase()}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              <div>
                                <h4 className="font-medium">{member.name}</h4>
                                <p className="text-sm text-primary mb-1">{member.position}</p>
                                {member.description && (
                                  <p className="text-sm text-neutral-600">{member.description}</p>
                                )}
                                {member.contactEmail && (
                                  <p className="text-xs text-neutral-500 mt-2 flex items-center">
                                    <MailIcon className="h-3 w-3 mr-1" />
                                    {member.contactEmail}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <UsersIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay miembros del equipo registrados</h3>
                          <p className="text-neutral-500">La información del equipo aparecerá aquí cuando esté disponible</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                
                {/* Pestaña de alianzas */}
                <TabsContent value="alianzas">
                  <Card className="card-shadow">
                    <CardHeader>
                      <CardTitle className="text-xl">Alianzas estratégicas</CardTitle>
                      <CardDescription>
                        {typedCenterDetails.allianceCount 
                          ? `${typedCenterDetails.allianceCount} alianzas establecidas con ${typedCenterDetails.name}`
                          : "No hay información disponible sobre alianzas de este centro."}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {loadingAlliances ? (
                        <div className="space-y-4">
                          {[...Array(2)].map((_, index) => (
                            <div key={index} className="p-4 border rounded-lg">
                              <div className="flex items-center justify-between mb-3">
                                <Skeleton className="h-6 w-48 mb-1" />
                                <Skeleton className="h-6 w-24 rounded-full" />
                              </div>
                              <Skeleton className="h-4 w-full mb-1" />
                              <Skeleton className="h-4 w-3/4 mb-3" />
                              <div className="flex justify-between">
                                <Skeleton className="h-4 w-32" />
                                <Skeleton className="h-4 w-20" />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : alliances && alliances.length > 0 ? (
                        <div className="space-y-4">
                          {alliances.map((alliance) => (
                            <div key={alliance.id} className="p-4 border border-neutral-200 rounded-lg hover:border-primary/30 hover:bg-primary/5 transition-colors">
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                                <h4 className="font-medium text-lg">{alliance.name}</h4>
                                <Badge 
                                  variant="outline" 
                                  className={`
                                    ${alliance.status === 'activa' ? 'bg-green-50 text-green-600 border-green-200' : 
                                      alliance.status === 'finalizada' ? 'bg-neutral-50 text-neutral-600 border-neutral-200' : 
                                      'bg-blue-50 text-blue-600 border-blue-200'}
                                  `}
                                >
                                  {alliance.status}
                                </Badge>
                              </div>
                              
                              <p className="text-sm text-neutral-700 mb-3">
                                {alliance.description || "Sin descripción disponible."}
                              </p>
                              
                              <div className="flex flex-col md:flex-row gap-4 text-xs text-neutral-500">
                                <div className="flex items-center">
                                  <NetworkIcon className="h-3.5 w-3.5 mr-1" />
                                  <span>Tipo: {alliance.type}</span>
                                </div>
                                
                                {(alliance.startDate || alliance.endDate) && (
                                  <div className="flex items-center">
                                    <Clock8Icon className="h-3.5 w-3.5 mr-1" />
                                    <span>
                                      {alliance.startDate 
                                        ? alliance.endDate 
                                          ? `Desde ${alliance.startDate} hasta ${alliance.endDate}`
                                          : `Desde ${alliance.startDate}`
                                        : `Hasta ${alliance.endDate}`
                                      }
                                    </span>
                                  </div>
                                )}
                                
                                {alliance.contactPerson && (
                                  <div className="flex items-center">
                                    <UserIcon className="h-3.5 w-3.5 mr-1" />
                                    <span>{alliance.contactPerson}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <NetworkIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay alianzas registradas</h3>
                          <p className="text-neutral-500">Las alianzas establecidas aparecerán aquí cuando estén disponibles</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                
                {/* Pestaña de líneas de trabajo */}
                <TabsContent value="lineas-trabajo">
                  <Card className="card-shadow">
                    <CardHeader>
                      <CardTitle className="text-xl">Líneas de trabajo</CardTitle>
                      <CardDescription>
                        Áreas de enfoque y especialización del centro
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {loadingWorkLines ? (
                        <div className="space-y-4">
                          {[...Array(3)].map((_, index) => (
                            <div key={index} className="p-4 border rounded-lg">
                              <Skeleton className="h-6 w-40 mb-2" />
                              <Skeleton className="h-4 w-full mb-1" />
                              <Skeleton className="h-4 w-3/4" />
                            </div>
                          ))}
                        </div>
                      ) : workLines && workLines.length > 0 ? (
                        <div className="space-y-4">
                          {workLines.map((workLine) => (
                            <div key={workLine.id} className="p-4 border border-neutral-200 rounded-lg hover:border-primary/30 hover:bg-primary/5 transition-colors">
                              <h4 className="font-medium text-lg mb-2 text-primary">{workLine.name}</h4>
                              <p className="text-sm text-neutral-700">
                                {workLine.description || "Sin descripción disponible."}
                              </p>
                              
                              {/* Mostrar objetivos o metas de la línea de trabajo si existen */}
                              {workLine.objectives && (
                                <div className="mt-3">
                                  <h5 className="text-sm font-medium mb-1">Objetivos</h5>
                                  <p className="text-sm text-neutral-600">{workLine.objectives}</p>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : typedCenterDetails.workLines ? (
                        <div className="space-y-4">
                          {typedCenterDetails.workLines.split(',').map((line, index) => (
                            <div key={index} className="p-4 border border-neutral-200 rounded-lg hover:border-primary/30 hover:bg-primary/5 transition-colors">
                              <h4 className="font-medium text-lg mb-2 text-primary">{line.trim()}</h4>
                              <p className="text-sm text-neutral-500 italic">
                                No hay información detallada disponible para esta línea de trabajo.
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <BookOpenIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay líneas de trabajo definidas</h3>
                          <p className="text-neutral-500">Las líneas de trabajo aparecerán aquí cuando estén disponibles</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                
                {/* Pestaña de estadísticas */}
                <TabsContent value="estadisticas">
                  <Card className="card-shadow">
                    <CardHeader>
                      <CardTitle className="text-xl">Datos territoriales</CardTitle>
                      <CardDescription>
                        Información estadística del territorio
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Datos demográficos */}
                        {typedCenterDetails.demographicData && (
                          <Card className="border border-neutral-200">
                            <CardHeader className="bg-primary/5 pb-2">
                              <CardTitle className="text-base">Datos demográficos</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                              <dl className="space-y-2 text-sm">
                                {Object.entries(typedCenterDetails.demographicData).map(([key, value]) => (
                                  <div key={key} className="grid grid-cols-2 gap-1">
                                    <dt className="font-medium capitalize">{key.replace(/_/g, ' ')}</dt>
                                    <dd className="text-neutral-600">{value}</dd>
                                  </div>
                                ))}
                              </dl>
                            </CardContent>
                          </Card>
                        )}
                        
                        {/* Datos económicos */}
                        {typedCenterDetails.economicData && (
                          <Card className="border border-neutral-200">
                            <CardHeader className="bg-primary/5 pb-2">
                              <CardTitle className="text-base">Datos económicos</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                              <dl className="space-y-2 text-sm">
                                {Object.entries(typedCenterDetails.economicData).map(([key, value]) => (
                                  key !== 'sectores' ? (
                                    <div key={key} className="grid grid-cols-2 gap-1">
                                      <dt className="font-medium capitalize">{key.replace(/_/g, ' ')}</dt>
                                      <dd className="text-neutral-600">{value}</dd>
                                    </div>
                                  ) : (
                                    <div key={key} className="pt-1">
                                      <p className="font-medium capitalize mb-1">{key.replace(/_/g, ' ')}</p>
                                      <dl className="pl-3 space-y-1 border-l-2 border-neutral-200">
                                        {Object.entries(value as Record<string, any>).map(([sectorKey, sectorValue]) => (
                                          <div key={sectorKey} className="grid grid-cols-2 gap-1">
                                            <dt className="font-medium capitalize">{sectorKey}</dt>
                                            <dd className="text-neutral-600">{sectorValue}</dd>
                                          </div>
                                        ))}
                                      </dl>
                                    </div>
                                  )
                                ))}
                              </dl>
                            </CardContent>
                          </Card>
                        )}
                        
                        {/* Datos de infraestructura */}
                        {typedCenterDetails.infrastructureData && (
                          <Card className="border border-neutral-200">
                            <CardHeader className="bg-primary/5 pb-2">
                              <CardTitle className="text-base">Infraestructura</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                              <dl className="space-y-2 text-sm">
                                {Object.entries(typedCenterDetails.infrastructureData).map(([key, value]) => (
                                  <div key={key} className="grid grid-cols-2 gap-1">
                                    <dt className="font-medium capitalize">{key.replace(/_/g, ' ')}</dt>
                                    <dd className="text-neutral-600">{value}</dd>
                                  </div>
                                ))}
                              </dl>
                            </CardContent>
                          </Card>
                        )}
                        
                        {/* Datos asociativos */}
                        {typedCenterDetails.associativeData && (
                          <Card className="border border-neutral-200">
                            <CardHeader className="bg-primary/5 pb-2">
                              <CardTitle className="text-base">Tejido asociativo</CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                              <dl className="space-y-2 text-sm">
                                {Object.entries(typedCenterDetails.associativeData).map(([key, value]) => (
                                  <div key={key} className="grid grid-cols-2 gap-1">
                                    <dt className="font-medium capitalize">{key.replace(/_/g, ' ')}</dt>
                                    <dd className="text-neutral-600">{value}</dd>
                                  </div>
                                ))}
                              </dl>
                            </CardContent>
                          </Card>
                        )}
                        
                        {/* Mensaje si no hay datos */}
                        {!typedCenterDetails.demographicData && !typedCenterDetails.economicData && 
                         !typedCenterDetails.infrastructureData && !typedCenterDetails.associativeData && (
                          <div className="col-span-full text-center py-12">
                            <FileTextIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay datos estadísticos disponibles</h3>
                            <p className="text-neutral-500">La información estadística aparecerá aquí cuando esté disponible</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </>
          ) : (
            // Mensaje cuando no se encuentra el centro
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle>Centro CIT no encontrado</CardTitle>
                <CardDescription>No se pudo cargar la información del centro solicitado</CardDescription>
              </CardHeader>
              <CardContent className="text-center py-6">
                <BuildingIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                <p className="text-neutral-600">No se encontró información para el centro con ID {centerId}</p>
              </CardContent>
              <CardFooter className="flex justify-center">
                <Link href="/gobernanza">
                  <Button>
                    <ArrowLeftIcon className="h-4 w-4 mr-2" />
                    Volver a la RED CIT
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}