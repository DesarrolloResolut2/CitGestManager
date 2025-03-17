import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPlaceholder } from "@/components/ui/map-placeholder";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  MapIcon, 
  MapPinIcon, 
  BuildingIcon, 
  LayoutIcon,
  ClipboardListIcon 
} from "lucide-react";

// Este componente representa un indicador de área territorial
type AreaIndicatorProps = {
  title: string;
  icon: React.ReactNode;
  color: string;
  metrics: Record<string, string | number>;
  onViewReport?: () => void;
  isLoading?: boolean;
};

const AreaIndicator = ({ 
  title, 
  icon, 
  color, 
  metrics, 
  onViewReport, 
  isLoading = false 
}: AreaIndicatorProps) => (
  <Card className="card-shadow">
    <CardHeader className="pb-2">
      <CardTitle className="text-lg font-heading flex items-center">
        <span className={`mr-2 ${color}`}>{icon}</span>
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      {isLoading ? (
        // Skeleton para carga
        [...Array(5)].map((_, i) => (
          <div key={i} className="flex justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))
      ) : (
        // Métricas reales
        Object.entries(metrics).map(([key, value], i) => (
          <div key={i} className="flex justify-between">
            <span className="text-sm text-neutral-600">{key}</span>
            <span className={`font-medium ${typeof value === 'string' && (value.startsWith('+') ? 'text-green-500' : value.startsWith('-') ? 'text-red-500' : '')}`}>
              {value}
            </span>
          </div>
        ))
      )}
      
      {onViewReport && (
        <Button 
          onClick={onViewReport}
          className={`mt-4 w-full py-2 text-sm border rounded hover:text-white transition-colors ${color.replace('text-', 'text-')} ${color.replace('text-', 'border-')} ${color.replace('text-', 'hover:bg-')}`}
        >
          Ver informe completo
        </Button>
      )}
    </CardContent>
  </Card>
);

export default function Territory() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Consulta para obtener métricas de territorio (esto se conectaría a tu API real)
  const { data, isLoading } = useQuery({
    queryKey: ["/api/municipalities"],
  });
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">
          <h1 className="text-2xl font-heading font-semibold mb-6">Gestión Territorial</h1>
          
          {/* Vista de mapa completa */}
          <Card className="card-shadow">
            <CardHeader className="px-4 py-3 border-b">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <CardTitle className="text-lg font-heading">Mapa de Intervención Territorial</CardTitle>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" className="inline-flex items-center">
                    <MapPinIcon className="h-4 w-4 mr-1" />
                    Centros CIT
                  </Button>
                  <Button variant="outline" size="sm" className="inline-flex items-center">
                    <BuildingIcon className="h-4 w-4 mr-1" />
                    Municipios &lt;5000
                  </Button>
                  <Button variant="outline" size="sm" className="inline-flex items-center">
                    <MapIcon className="h-4 w-4 mr-1" />
                    Áreas Prioritarias
                  </Button>
                  <Button variant="outline" size="sm" className="inline-flex items-center">
                    <ClipboardListIcon className="h-4 w-4 mr-1" />
                    Proyectos
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-0">
              <MapPlaceholder 
                height="h-96" 
                text="Mapa interactivo completo"
                subtext="Visualiza todas las capas de información territorial" 
              />
            </CardContent>
          </Card>
          
          {/* Indicadores territoriales */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Demografía */}
            <AreaIndicator
              title="Demografía"
              icon={<MapPinIcon className="h-5 w-5" />}
              color="text-primary"
              isLoading={isLoading}
              metrics={{
                "Población total": "142,368",
                "Densidad (hab/km²)": "27.4",
                "Población rural": "68%",
                "Envejecimiento": "32%",
                "Despoblación (anual)": "-1.8%"
              }}
              onViewReport={() => {}}
            />
            
            {/* Economía */}
            <AreaIndicator
              title="Economía"
              icon={<LayoutIcon className="h-5 w-5" />}
              color="text-secondary"
              isLoading={isLoading}
              metrics={{
                "Renta per cápita": "17,654 €",
                "Desempleo": "14.2%",
                "Empresas registradas": "843",
                "Sector primario": "32%",
                "Turismo (pernoctaciones)": "+5.3%"
              }}
              onViewReport={() => {}}
            />
            
            {/* Infraestructura */}
            <AreaIndicator
              title="Infraestructura"
              icon={<BuildingIcon className="h-5 w-5" />}
              color="text-accent"
              isLoading={isLoading}
              metrics={{
                "Cobertura fibra": "75%",
                "Cobertura 4G/5G": "86%", 
                "Tiempo a hospital": "38 min",
                "Centros educativos": "47",
                "Centros digitales": "12"
              }}
              onViewReport={() => {}}
            />
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
