import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePermissions } from "@/hooks/use-permissions";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";

// Componentes UI
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Íconos
import {
  CalendarIcon,
  ClipboardCheckIcon,
  ClipboardListIcon,
  AlertCircleIcon,
  EyeIcon,
  BarChartIcon
} from "lucide-react";

// Componentes Layout
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Footer } from "@/components/layout/footer";

// Interfaces
interface Survey {
  id: number;
  title: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function SurveysPage() {
  // Protected route logic handled by App.tsx routing
  const { hasRole } = usePermissions();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Consulta para obtener encuestas activas
  const { data: surveys, isLoading } = useQuery<Survey[]>({
    queryKey: ['/api/surveys', 'active'],
    enabled: true
  });

  // Función para formatear la fecha
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleSurveyClick = (surveyId: number) => {
    navigate(`/encuesta/${surveyId}`);
  };

  const handleResultsClick = (surveyId: number) => {
    if (hasRole(['admin', 'manager'])) {
      navigate(`/encuesta-resultados/${surveyId}`);
    } else {
      toast({
        title: "Acceso restringido",
        description: "No tienes permisos para ver los resultados de esta encuesta.",
        variant: "destructive"
      });
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-primary">TÚ opinión nos IMPORTA</h1>
              <p className="text-muted-foreground mt-2">
                Tu participación en estas encuestas es fundamental para mejorar nuestros servicios y la plataforma
              </p>
              <p className="text-muted-foreground mt-1">
                Tus respuestas nos ayudarán a adaptar mejor nuestra oferta a las necesidades reales del territorio
              </p>
            </div>
            
            {hasRole(['admin', 'manager']) && (
              <Button onClick={() => navigate('/encuestas-admin')}>
                <ClipboardListIcon className="h-4 w-4 mr-2" />
                Administrar Encuestas
              </Button>
            )}
          </div>
          
          {/* Lista de encuestas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              // Skeleton para carga
              Array.from({ length: 6 }).map((_, index) => (
                <Card key={index} className="flex flex-col">
                  <CardHeader className="pb-2">
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-3 w-1/2" />
                  </CardHeader>
                  <CardContent className="flex-1">
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-8 w-full" />
                  </CardFooter>
                </Card>
              ))
            ) : surveys && surveys.length > 0 ? (
              surveys.map(survey => (
                <Card key={survey.id} className="flex flex-col hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg text-primary font-bold">{survey.title}</CardTitle>
                      <Badge variant={survey.isActive ? "default" : "outline"}>
                        {survey.isActive ? "Activa" : "Inactiva"}
                      </Badge>
                    </div>
                    <CardDescription>
                      {survey.description === "Encuesta sobre el CIT" && (
                        <Badge variant="secondary" className="mt-1">Centro de Innovación Territorial</Badge>
                      )}
                      {survey.description === "Encuesta sobre la aplicación" && (
                        <Badge variant="secondary" className="mt-1">Plataforma CITGEST</Badge>
                      )}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground mb-2">
                      Tu participación nos ayudará a mejorar y adaptarnos a tus necesidades.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Actualizada el {formatDate(survey.updatedAt)}
                    </p>
                  </CardContent>
                  
                  <CardFooter className="flex justify-end space-x-2 pt-2 border-t">
                    <Button 
                      variant="default" 
                      size="sm" 
                      onClick={() => handleSurveyClick(survey.id)}
                      className="w-full"
                    >
                      <ClipboardCheckIcon className="h-4 w-4 mr-1" />
                      Responder Encuesta
                    </Button>
                    
                    {hasRole(['admin', 'manager']) && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleResultsClick(survey.id)}
                      >
                        <BarChartIcon className="h-4 w-4 mr-1" />
                        Ver Resultados
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))
            ) : (
              <div className="col-span-full flex justify-center items-center p-8">
                <Alert>
                  <AlertCircleIcon className="h-4 w-4 mr-2" />
                  <AlertTitle>No hay encuestas disponibles</AlertTitle>
                  <AlertDescription>
                    Actualmente no hay encuestas activas para responder.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}