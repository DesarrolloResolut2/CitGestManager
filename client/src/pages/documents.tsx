import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Document } from "@shared/schema";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/hooks/use-permissions";
import {
  AlertCircleIcon,
  FileIcon, 
  FileTextIcon, 
  SearchIcon, 
  FilterIcon, 
  DownloadIcon, 
  PlusIcon,
  Clock,
  CalendarIcon,
  TrashIcon,
  PencilIcon
} from "lucide-react";

// Componente para un documento individual
type DocumentCardProps = {
  document: Document;
  isLoading?: boolean;
};

const DocumentCard = ({ document, isLoading = false }: DocumentCardProps) => {
  // Hook para verificar permisos
  const { can } = usePermissions();
  
  // Función para seleccionar el icono según el tipo de archivo
  const getDocumentIcon = (fileType: string) => {
    switch (fileType?.toLowerCase()) {
      case 'pdf':
        return <FileTextIcon className="h-8 w-8 text-red-500" />;
      case 'doc':
      case 'docx':
        return <FileTextIcon className="h-8 w-8 text-blue-500" />;
      default:
        return <FileIcon className="h-8 w-8 text-neutral-500" />;
    }
  };

  // Función para obtener tiempo relativo
  const getTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days > 0) return `Hace ${days} día${days > 1 ? 's' : ''}`;
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours > 0) return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
    
    const minutes = Math.floor(diff / (1000 * 60));
    if (minutes > 0) return `Hace ${minutes} minuto${minutes > 1 ? 's' : ''}`;
    
    return "Hace un momento";
  };

  if (isLoading) {
    return (
      <Card className="card-shadow hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start">
            <Skeleton className="h-12 w-12 rounded mr-4" />
            <div className="flex-1">
              <Skeleton className="h-5 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2 mb-3" />
              <div className="flex justify-between items-center">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-8 w-24 rounded" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-shadow hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start">
          <div className="mr-4">
            {getDocumentIcon(document.fileType)}
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-lg">{document.title}</h3>
            <p className="text-sm text-neutral-500 mb-3">{document.description || 'Sin descripción'}</p>
            <div className="flex justify-between items-center">
              <div className="flex items-center text-xs text-neutral-500">
                <Clock className="h-3 w-3 mr-1" />
                {getTimeAgo(document.updatedAt)}
              </div>
              
              <div className="flex space-x-2">
                {/* Solo mostrar opciones de eliminar si el usuario tiene permisos */}
                {can("documents/delete") && (
                  <Button size="sm" variant="outline" className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50">
                    <TrashIcon className="h-4 w-4" />
                  </Button>
                )}
                
                {/* Mostrar botón de editar para usuarios con permisos de subida */}
                {can("documents/upload") && (
                  <Button size="sm" variant="outline" className="gap-1">
                    <PencilIcon className="h-4 w-4" />
                  </Button>
                )}
                
                {/* El botón de descargar está disponible para todos los usuarios */}
                <Button size="sm" variant="outline" className="gap-1">
                  <DownloadIcon className="h-4 w-4" />
                  Descargar
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default function Documents() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Usar el hook de permisos
  const { can } = usePermissions();
  
  // Consulta para obtener documentos
  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });
  
  // Filtrar documentos por tipo (normativa, protocolo, guía, reporte)
  const normativas = documents?.filter(doc => doc.type === 'normativa') || [];
  const protocolos = documents?.filter(doc => doc.type === 'protocolo') || [];
  const guias = documents?.filter(doc => doc.type === 'guía') || [];
  const reportes = documents?.filter(doc => doc.type === 'reporte') || [];
  
  // Filtrar documentos por término de búsqueda
  const filteredDocuments = documents?.filter(doc => 
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (doc.description && doc.description.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-heading font-semibold">Gestión de Documentos</h1>
            
            {/* Mostrar el botón "Subir Documento" solo si el usuario tiene permisos */}
            {can("documents/upload") ? (
              <Button>
                <PlusIcon className="h-4 w-4 mr-2" />
                Subir Documento
              </Button>
            ) : (
              <div className="flex items-center text-sm text-amber-600">
                <AlertCircleIcon className="h-4 w-4 mr-1" />
                <span>Permisos limitados</span>
              </div>
            )}
          </div>
          
          {/* Barra de búsqueda y filtros */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 h-4 w-4" />
              <Input 
                placeholder="Buscar documentos..." 
                className="pl-10"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" className="shrink-0">
              <FilterIcon className="h-4 w-4 mr-2" />
              Filtros
            </Button>
          </div>
          
          {/* Documentos */}
          <div>
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="all">Todos</TabsTrigger>
                <TabsTrigger value="normativa">Normativa</TabsTrigger>
                <TabsTrigger value="protocolos">Protocolos</TabsTrigger>
                <TabsTrigger value="guias">Guías</TabsTrigger>
                <TabsTrigger value="reportes">Reportes</TabsTrigger>
              </TabsList>
              
              <TabsContent value="all">
                <div className="space-y-4">
                  {isLoading ? (
                    // Mostrar skeletons durante la carga
                    [...Array(3)].map((_, index) => (
                      <DocumentCard key={index} document={{} as Document} isLoading={true} />
                    ))
                  ) : searchTerm ? (
                    // Mostrar resultados de búsqueda
                    filteredDocuments.length > 0 ? (
                      <div className="space-y-4">
                        <div className="text-sm text-neutral-500 mb-2">
                          Mostrando {filteredDocuments.length} resultado{filteredDocuments.length !== 1 ? 's' : ''} para "{searchTerm}"
                        </div>
                        {filteredDocuments.map(document => (
                          <DocumentCard key={document.id} document={document} />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <SearchIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-neutral-800 mb-1">No se encontraron documentos</h3>
                        <p className="text-neutral-500">No hay documentos que coincidan con "{searchTerm}"</p>
                      </div>
                    )
                  ) : documents && documents.length > 0 ? (
                    // Mostrar todos los documentos
                    documents.map(document => (
                      <DocumentCard key={document.id} document={document} />
                    ))
                  ) : (
                    // Mensaje cuando no hay documentos
                    <div className="text-center py-12">
                      <FileIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay documentos</h3>
                      <p className="text-neutral-500">Sube un nuevo documento usando el botón "Subir Documento"</p>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="normativa">
                <div className="space-y-4">
                  {isLoading ? (
                    // Mostrar skeletons durante la carga
                    [...Array(2)].map((_, index) => (
                      <DocumentCard key={index} document={{} as Document} isLoading={true} />
                    ))
                  ) : normativas.length > 0 ? (
                    // Mostrar normativas
                    normativas.map(document => (
                      <DocumentCard key={document.id} document={document} />
                    ))
                  ) : (
                    // Mensaje cuando no hay normativas
                    <div className="text-center py-12">
                      <FileTextIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay normativas</h3>
                      <p className="text-neutral-500">Sube una nueva normativa usando el botón "Subir Documento"</p>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="protocolos">
                <div className="space-y-4">
                  {isLoading ? (
                    // Mostrar skeletons durante la carga
                    [...Array(2)].map((_, index) => (
                      <DocumentCard key={index} document={{} as Document} isLoading={true} />
                    ))
                  ) : protocolos.length > 0 ? (
                    // Mostrar protocolos
                    protocolos.map(document => (
                      <DocumentCard key={document.id} document={document} />
                    ))
                  ) : (
                    // Mensaje cuando no hay protocolos
                    <div className="text-center py-12">
                      <FileTextIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay protocolos</h3>
                      <p className="text-neutral-500">Sube un nuevo protocolo usando el botón "Subir Documento"</p>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="guias">
                <div className="space-y-4">
                  {isLoading ? (
                    // Mostrar skeletons durante la carga
                    [...Array(2)].map((_, index) => (
                      <DocumentCard key={index} document={{} as Document} isLoading={true} />
                    ))
                  ) : guias.length > 0 ? (
                    // Mostrar guías
                    guias.map(document => (
                      <DocumentCard key={document.id} document={document} />
                    ))
                  ) : (
                    // Mensaje cuando no hay guías
                    <div className="text-center py-12">
                      <FileTextIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay guías</h3>
                      <p className="text-neutral-500">Sube una nueva guía usando el botón "Subir Documento"</p>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="reportes">
                <div className="space-y-4">
                  {isLoading ? (
                    // Mostrar skeletons durante la carga
                    [...Array(2)].map((_, index) => (
                      <DocumentCard key={index} document={{} as Document} isLoading={true} />
                    ))
                  ) : reportes.length > 0 ? (
                    // Mostrar reportes
                    reportes.map(document => (
                      <DocumentCard key={document.id} document={document} />
                    ))
                  ) : (
                    // Mensaje cuando no hay reportes
                    <div className="text-center py-12">
                      <FileTextIcon className="h-12 w-12 text-neutral-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-neutral-800 mb-1">No hay reportes</h3>
                      <p className="text-neutral-500">Sube un nuevo reporte usando el botón "Subir Documento"</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
