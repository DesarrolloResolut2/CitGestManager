import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { InteractiveMap } from "@/components/ui/interactive-map";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPinIcon, ArrowRightIcon, BuildingIcon, HomeIcon, TargetIcon, LandmarkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { type CITCenter } from "@shared/schema";

type TerritoryMetrics = {
  citCentersCount: number;
  totalMunicipalities: number;
  smallMunicipalities: number;
  strategicMunicipalities: number;
};

export function TerritoryOverview() {
  const { data: metrics, isLoading } = useQuery<TerritoryMetrics>({
    queryKey: ["/api/dashboard-metrics"],
  });

  // Consulta para obtener los centros CIT
  const { data: citCenters, isLoading: isLoadingCITCenters } = useQuery<CITCenter[]>({
    queryKey: ["/api/cit-centers"],
  });

  // Estado para almacenar las ubicaciones del mapa
  const [mapLocations, setMapLocations] = useState<any[]>([]);

  // Efecto para crear las ubicaciones del mapa usando datos reales
  useEffect(() => {
    const locations: any[] = [];
    
    // Añadir nodo principal
    locations.push({ 
      id: 500, 
      name: "Nodo CIT MITECO-CIUDEN", 
      position: [42.6142, -6.5802] as [number, number], 
      type: "citCenterMain" as const, 
      description: "Oficina Principal - Nodo CIT MITECO-CIUDEN, Cubillos del Sil (León)"
    });
    
    // Añadir centros CIT desde la API
    if (citCenters && citCenters.length > 0) {
      citCenters.forEach(center => {
        if (center.latitude && center.longitude) {
          // Convertir las coordenadas a números y asegurar que son un array de 2 elementos
          const lat = parseFloat(center.latitude);
          const lng = parseFloat(center.longitude);
          
          locations.push({
            id: center.id,
            name: center.name,
            position: [lat, lng] as [number, number],
            type: "citCenter" as const,
            description: `Centro de Innovación Territorial de ${center.location.split(",")[0]}`
          });
        }
      });
    }
    
    setMapLocations(locations);
  }, [citCenters]);

  // Stats card component
  const StatCard = ({ 
    title, 
    value, 
    icon, 
    color 
  }: { 
    title: string, 
    value: number | string, 
    icon: React.ReactNode,
    color: string 
  }) => (
    <div className={cn(
      "px-4 py-3 rounded-xl shadow-md flex items-center gap-3 bg-gradient-to-br",
      color === "purple" && "from-purple-50 to-indigo-50 border border-purple-100",
      color === "blue" && "from-blue-50 to-sky-50 border border-blue-100",
      color === "amber" && "from-amber-50 to-orange-50 border border-amber-100",
      color === "emerald" && "from-emerald-50 to-teal-50 border border-emerald-100"
    )}>
      <div className={cn(
        "p-2 rounded-lg flex-shrink-0",
        color === "purple" && "bg-purple-100 text-purple-600",
        color === "blue" && "bg-blue-100 text-blue-600",
        color === "amber" && "bg-amber-100 text-amber-600",
        color === "emerald" && "bg-emerald-100 text-emerald-600"
      )}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className={cn(
          "text-lg font-bold",
          color === "purple" && "text-purple-700",
          color === "blue" && "text-blue-700",
          color === "amber" && "text-amber-700",
          color === "emerald" && "text-emerald-700"
        )}>{value}</p>
      </div>
    </div>
  );

  // Ubicaciones de ejemplo para el mapa
  const demoLocations = [
    {
      id: 1,
      name: "CIT Lab Teruel",
      position: [40.3459, -1.1079] as [number, number],
      type: 'citCenterMain' as const,
      description: "Centro principal de innovación territorial"
    },
    {
      id: 2,
      name: "CIT Lab Badajoz",
      position: [38.8786, -6.9709] as [number, number],
      type: 'citCenter' as const,
      description: "Centro de innovación regional"
    },
    {
      id: 3,
      name: "CIT Lab Soria",
      position: [41.7636, -2.4638] as [number, number],
      type: 'citCenter' as const,
      description: "Centro de innovación rural"
    },
    {
      id: 4,
      name: "CIT Lab Cuenca",
      position: [40.0703, -2.1374] as [number, number],
      type: 'citCenter' as const,
      description: "Centro de transformación digital rural"
    }
  ];
  
  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-lg">
      {/* Cabecera con gradiente */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-white">Mapa Territorial</h2>
            <p className="text-purple-100 text-sm mt-1">Distribución de centros y municipios</p>
          </div>
          
          <Link href="/territorio">
            <Button 
              className="rounded-full bg-white/20 text-white hover:bg-white/30 border-0 gap-1.5"
              size="sm"
            >
              <span>Ver mapa</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
      
      {/* Mapa */}
      <div className="px-6 pt-6 pb-4">
        <div className="rounded-xl overflow-hidden shadow-md border border-gray-200">
          {isLoadingCITCenters ? (
            <div className="h-64 bg-gray-100 flex items-center justify-center">
              <div className="text-center">
                <MapPinIcon className="h-12 w-12 text-gray-300 mb-2 animate-pulse mx-auto" />
                <p className="text-gray-400">Cargando mapa territorial...</p>
              </div>
            </div>
          ) : (
            <InteractiveMap
              height="h-64"
              initialCenter={[40.0, -3.7]}
              initialZoom={5}
              locations={mapLocations.length > 0 ? mapLocations : demoLocations}
              showCitCenters={true}
              showMunicipalities={false}
              showPriorityAreas={false}
              showProjects={false}
            />
          )}
        </div>
        
        {/* Métricas territoriales */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading ? (
            // Skeleton loader para métricas territoriales
            [...Array(4)].map((_, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-xl animate-pulse">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-lg" />
                  <div>
                    <Skeleton className="h-3 w-20 mb-2" />
                    <Skeleton className="h-5 w-10" />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <>
              <StatCard 
                title="Centros CIT" 
                value={metrics?.citCentersCount || 6} 
                icon={<BuildingIcon className="h-5 w-5" />}
                color="purple"
              />
              <StatCard 
                title="Municipios" 
                value={metrics?.totalMunicipalities || 47} 
                icon={<LandmarkIcon className="h-5 w-5" />}
                color="blue"
              />
              <StatCard 
                title="Rurales" 
                value={metrics?.smallMunicipalities || 32} 
                icon={<HomeIcon className="h-5 w-5" />}
                color="amber"
              />
              <StatCard 
                title="Estratégicos" 
                value={metrics?.strategicMunicipalities || 8} 
                icon={<TargetIcon className="h-5 w-5" />}
                color="emerald"
              />
            </>
          )}
        </div>
      </div>
      
      {/* Pie con acción */}
      <div className="bg-gradient-to-r from-gray-50 to-purple-50 p-4 flex justify-between items-center border-t border-gray-100">
        <div className="flex items-center text-sm text-gray-500">
          <MapPinIcon className="h-4 w-4 mr-2 text-purple-500" />
          <span>
            {isLoadingCITCenters
              ? "Cargando centros CIT..."
              : `${mapLocations.length} ${mapLocations.length === 1 ? "centro CIT" : "centros CIT"} activos`}
          </span>
        </div>
        
        <Link href="/territorio">
          <Button 
            variant="outline" 
            className="border-purple-200 text-purple-600 hover:bg-purple-50 transition-colors gap-1.5 rounded-full px-4"
          >
            <span>Ampliar mapa</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
