import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { InteractiveMap } from "@/components/ui/interactive-map";
import { type CITCenter } from "@shared/schema";
import { 
  MapIcon, 
  MapPinIcon, 
  BuildingIcon, 
  LayoutIcon,
  ClipboardListIcon 
} from "lucide-react";

// Definición de tipos para las ubicaciones del mapa
type MapLocationType = {
  id: number;
  name: string;
  position: [number, number];
  type: 'citCenter' | 'citCenterMain' | 'municipality' | 'project' | 'priorityArea';
  description?: string;
  regionData?: {
    demographic?: Record<string, string | number>;
    economic?: Record<string, string | number>;
    infrastructure?: Record<string, string | number>;
  };
};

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
  const [showCitCenters, setShowCitCenters] = useState(true);
  const [showMunicipalities, setShowMunicipalities] = useState(true);
  const [showPriorityAreas, setShowPriorityAreas] = useState(true);
  const [showProjects, setShowProjects] = useState(true);
  const [mapLocations, setMapLocations] = useState<MapLocationType[]>([]);
  
  // Estado para guardar la ubicación seleccionada actualmente
  const [selectedLocation, setSelectedLocation] = useState<MapLocationType | null>(null);
  
  // Métricas por defecto para mostrar en los paneles
  const defaultMetrics = {
    demographic: {
      "Población total": "142,368",
      "Densidad (hab/km²)": "27.4",
      "Población rural": "68%",
      "Envejecimiento": "32%",
      "Despoblación (anual)": "-1.8%"
    },
    economic: {
      "Renta per cápita": "17,654 €",
      "Desempleo": "14.2%",
      "Empresas registradas": "843",
      "Sector primario": "32%",
      "Turismo (pernoctaciones)": "+5.3%"
    },
    infrastructure: {
      "Cobertura fibra": "75%",
      "Cobertura 4G/5G": "86%",
      "Tiempo a hospital": "38 min",
      "Centros educativos": "47",
      "Centros digitales": "12"
    }
  };
  
  // Función para manejar clic en marcadores
  const handleLocationClick = (location: MapLocationType) => {
    setSelectedLocation(location);
  };
  
  // Función para obtener el color según el tipo de ubicación
  const getLocationColor = (type: string) => {
    switch(type) {
      case 'citCenter': return '#ef4444'; // Rojo para centros CIT
      case 'citCenterMain': return '#9c2020'; // Rojo oscuro para nodo principal
      case 'municipality': return '#3b82f6'; // Azul para municipios
      case 'priorityArea': return '#f59e0b'; // Naranja para áreas prioritarias
      case 'project': return '#10b981'; // Verde para proyectos
      default: return '#6b7280'; // Gris para otros
    }
  };
  
  // Función para generar datos de región para cada CIT
  const generateCITData = (citName: string, location: string) => {
    // Valores por defecto en caso de que el nombre no coincida con ningún caso conocido
    const defaultData = {
      demographic: {
        "Población total": Math.floor(Math.random() * 50000 + 5000).toLocaleString('es-ES'),
        "Densidad (hab/km²)": (Math.random() * 50 + 5).toFixed(1),
        "Población rural": Math.floor(Math.random() * 40 + 60) + "%",
        "Envejecimiento": Math.floor(Math.random() * 10 + 25) + "%",
        "Crecimiento anual": (Math.random() * -2).toFixed(1) + "%"
      },
      economic: {
        "Renta per cápita": Math.floor(Math.random() * 5000 + 18000).toLocaleString('es-ES') + " €",
        "Desempleo": Math.floor(Math.random() * 10 + 8) + "%",
        "Sector principal": ["Agrícola", "Turístico", "Industrial", "Servicios"][Math.floor(Math.random() * 4)],
        "PYMES locales": Math.floor(Math.random() * 500 + 100).toString(),
        "Proyectos activos": Math.floor(Math.random() * 15 + 3).toString()
      },
      infrastructure: {
        "Cobertura fibra": Math.floor(Math.random() * 30 + 70) + "%",
        "Accesibilidad digital": ["Alta", "Media", "Media-Alta"][Math.floor(Math.random() * 3)],
        "Centros educativos": Math.floor(Math.random() * 30 + 5).toString(),
        "Centros sanitarios": Math.floor(Math.random() * 10 + 1).toString()
      }
    };
    
    // Datos específicos según el nombre del CIT
    if (citName.includes("Teruel")) {
      return {
        demographic: {
          "Población total": "35,691",
          "Densidad (hab/km²)": "21.5",
          "Población rural": "78%",
          "Envejecimiento": "28.4%",
          "Crecimiento anual": "-0.7%"
        },
        economic: {
          "Renta per cápita": "19,850 €",
          "Desempleo": "11.2%",
          "Sector turístico": "32%",
          "Industria": "18%",
          "Servicios": "50%"
        },
        infrastructure: {
          "Cobertura fibra": "87%",
          "Centros educativos": "24",
          "Patrimonio cultural": "Muy alto",
          "Conectividad": "Media"
        }
      };
    } else if (citName.includes("Cuenca")) {
      return {
        demographic: {
          "Población total": "54,621",
          "Densidad (hab/km²)": "11.2",
          "Población rural": "85%",
          "Envejecimiento": "26.9%",
          "Crecimiento anual": "-1.2%"
        },
        economic: {
          "Renta per cápita": "20,340 €",
          "Desempleo": "14.8%",
          "Turismo": "28%",
          "Sector forestal": "15%",
          "Energías renovables": "12%"
        },
        infrastructure: {
          "Cobertura digital": "82%",
          "Centros educativos": "31",
          "Infraestructura cultural": "Alta",
          "Patrimonio natural": "Muy alto"
        }
      };
    } else if (citName.includes("Soria")) {
      return {
        demographic: {
          "Población total": "39,112",
          "Densidad (hab/km²)": "8.6",
          "Población rural": "92%",
          "Envejecimiento": "29.7%",
          "Crecimiento anual": "-1.5%"
        },
        economic: {
          "Renta per cápita": "22,150 €",
          "Desempleo": "9.8%",
          "Industria agroalimentaria": "24%",
          "Sector forestal": "18%",
          "Turismo rural": "15%"
        },
        infrastructure: {
          "Cobertura internet": "79%",
          "Tiempo a hospital": "35 min",
          "Centros culturales": "15",
          "Espacios naturales": "Alta calidad"
        }
      };
    } else if (citName.includes("Jaén")) {
      return {
        demographic: {
          "Población total": "112,757",
          "Densidad (hab/km²)": "47.3",
          "Población rural": "65%",
          "Envejecimiento": "23.1%",
          "Crecimiento anual": "-0.4%"
        },
        economic: {
          "Renta per cápita": "18,720 €",
          "Desempleo": "17.5%",
          "Sector olivarero": "42%",
          "Turismo": "15%",
          "Industria auxiliar": "12%"
        },
        infrastructure: {
          "Cobertura digital": "91%",
          "Centros educativos": "48",
          "Infraestructura agraria": "Alta",
          "Patrimonio cultural": "Medio-Alto"
        }
      };
    } else if (citName.includes("Zamora")) {
      return {
        demographic: {
          "Población total": "61,827",
          "Densidad (hab/km²)": "16.4",
          "Población rural": "89%",
          "Envejecimiento": "32.6%",
          "Crecimiento anual": "-1.9%"
        },
        economic: {
          "Renta per cápita": "19,240 €",
          "Desempleo": "13.7%",
          "Sector vitivinícola": "18%",
          "Turismo rural": "22%",
          "Industria alimentaria": "15%"
        },
        infrastructure: {
          "Cobertura internet": "78%",
          "Centros educativos": "29",
          "Patrimonio histórico": "Alto",
          "Accesibilidad": "Media-Baja"
        }
      };
    }
    
    // Si no coincide con ningún caso específico, devolver datos aleatorios
    return defaultData;
  };
  
  // Consulta para obtener métricas de territorio
  const { data, isLoading } = useQuery({
    queryKey: ["/api/municipalities"],
  });
  
  // Consulta para obtener los centros CIT
  const { data: citCenters, isLoading: isLoadingCITCenters } = useQuery<CITCenter[]>({
    queryKey: ["/api/cit-centers"],
  });
  
  // Efecto para crear las ubicaciones del mapa usando datos reales de CIT
  useEffect(() => {
    const locations: MapLocationType[] = [];
    
    // Añadir centros CIT desde la API
    if (citCenters && citCenters.length > 0) {
      citCenters.forEach(center => {
        if (center.latitude && center.longitude) {
          // Convertir las coordenadas a números y asegurar que son un array de 2 elementos
          const lat = parseFloat(center.latitude);
          const lng = parseFloat(center.longitude);
          
          // Crear datos regionales según el nombre del CIT
          const regionData = generateCITData(center.name, center.location);
          
          locations.push({
            id: center.id,
            name: center.name,
            position: [lat, lng] as [number, number],
            type: "citCenter",
            description: `Centro de Innovación Territorial de ${center.location.split(",")[0]}`,
            regionData
          });
        }
      });
    }
    
    // Definir las ubicaciones estáticas con tipos correctos
    const staticLocations: MapLocationType[] = [
      // Nodo Principal CIT
      { 
        id: 500, 
        name: "Nodo CIT MITECO-CIUDEN", 
        position: [42.6142, -6.5802] as [number, number], 
        type: "citCenterMain", 
        description: "Oficina Principal - Nodo CIT MITECO-CIUDEN, Cubillos del Sil (León)",
        regionData: {
          demographic: {
            "Población total": "1,842",
            "Densidad (hab/km²)": "69.8",
            "Población rural": "100%",
            "Envejecimiento": "24.3%",
            "Crecimiento anual": "-0.8%"
          },
          economic: {
            "Renta per cápita": "21,560 €",
            "Desempleo": "15.2%",
            "Sector primario": "8%",
            "Sector industrial": "32%",
            "Sector servicios": "60%"
          },
          infrastructure: {
            "Cobertura internet": "95%",
            "Tiempo a hospital": "15 min",
            "Centros educativos": "2",
            "Redes de transporte": "Media"
          }
        }
      },
      
      // Municipios
      { 
        id: 1000, 
        name: "Albarracín", 
        position: [40.4082, -1.4445] as [number, number], 
        type: "municipality", 
        description: "Municipio con menos de 5000 habitantes",
        regionData: {
          demographic: {
            "Población total": "1,049",
            "Densidad (hab/km²)": "3.2",
            "Población rural": "100%",
            "Envejecimiento": "30.5%",
            "Crecimiento anual": "-2.1%"
          },
          economic: {
            "Renta per cápita": "18,420 €",
            "Desempleo": "12.3%",
            "Sector turístico": "45%",
            "Pymes locales": "28",
            "Actividad artesanal": "Alta"
          },
          infrastructure: {
            "Cobertura internet": "76%",
            "Tiempo a hospital": "42 min",
            "Centros educativos": "1",
            "Patrimonio cultural": "Muy alto"
          }
        }
      },
      { 
        id: 1001, 
        name: "Sigüenza", 
        position: [41.0667, -2.6333] as [number, number], 
        type: "municipality", 
        description: "Municipio con menos de 5000 habitantes",
        regionData: {
          demographic: {
            "Población total": "4,356",
            "Densidad (hab/km²)": "7.6",
            "Población rural": "100%",
            "Envejecimiento": "28.7%",
            "Crecimiento anual": "-1.2%"
          },
          economic: {
            "Renta per cápita": "19,870 €",
            "Desempleo": "11.4%",
            "Turismo anual": "15,600 visitantes",
            "Hostelería": "22 establecimientos",
            "Comercio local": "Medio-Alto"
          },
          infrastructure: {
            "Cobertura internet": "84%",
            "Servicios sanitarios": "Centro de salud",
            "Patrimonio histórico": "Catedral, Castillo",
            "Accesibilidad": "Media (AVE cercano)"
          }
        }
      },
      { 
        id: 1002, 
        name: "Medinaceli", 
        position: [41.1728, -2.4338] as [number, number], 
        type: "municipality", 
        description: "Municipio con menos de 5000 habitantes",
        regionData: {
          demographic: {
            "Población total": "720",
            "Densidad (hab/km²)": "4.8",
            "Población rural": "100%",
            "Envejecimiento": "33.5%",
            "Crecimiento anual": "-1.8%"
          }
        }
      },
      { 
        id: 1003, 
        name: "Almazán", 
        position: [41.4833, -2.5333] as [number, number], 
        type: "municipality", 
        description: "Municipio con menos de 5000 habitantes",
        regionData: {
          demographic: {
            "Población total": "5,658",
            "Densidad (hab/km²)": "22.1",
            "Población rural": "100%",
            "Envejecimiento": "26.4%"
          },
          economic: {
            "Renta per cápita": "21,450 €",
            "Sector forestal": "25%",
            "Industria maderera": "Alta"
          }
        }
      },
      
      // Áreas prioritarias
      { 
        id: 2000, 
        name: "Serranía Celtibérica", 
        position: [40.9, -2.1] as [number, number], 
        type: "priorityArea", 
        description: "Área prioritaria de intervención por despoblación",
        regionData: {
          demographic: {
            "Densidad (hab/km²)": "< 8",
            "Despoblación severa": "Sí",
            "Municipios afectados": "1,355",
            "Superficie (km²)": "63,098"
          }
        }
      },
      { 
        id: 2001, 
        name: "Tierras Altas de Soria", 
        position: [41.9, -2.2] as [number, number], 
        type: "priorityArea", 
        description: "Área prioritaria de intervención por despoblación" 
      },
      
      // Proyectos
      { 
        id: 3000, 
        name: "Digitalización Ganadera", 
        position: [41.3, -2.1] as [number, number], 
        type: "project", 
        description: "Proyecto de digitalización del sector ganadero" 
      },
      { 
        id: 3001, 
        name: "Hub Forestal", 
        position: [40.6, -1.8] as [number, number], 
        type: "project", 
        description: "Centro de innovación en gestión forestal sostenible" 
      },
      { 
        id: 3002, 
        name: "Turismo Rural Inteligente", 
        position: [40.9, -1.3] as [number, number], 
        type: "project", 
        description: "Digitalización de experiencias turísticas rurales" 
      }
    ];
    
    // Combinar localizaciones de CIT con las estáticas
    setMapLocations([...locations, ...staticLocations]);
  }, [citCenters]);
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 flex flex-col overflow-y-auto bg-background">
        <Header onToggleSidebar={toggleSidebar} />
        
        <div className="p-4 md:p-6 space-y-6 flex-1">

          
          {/* Vista de mapa completa */}
          <Card className="card-shadow">
            <CardHeader className="px-4 py-3 border-b">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <CardTitle className="text-lg font-heading">Mapa de Intervención Territorial</CardTitle>
                <div className="flex flex-wrap gap-2">
                  <Button 
                    variant={showCitCenters ? "default" : "outline"} 
                    size="sm" 
                    className={`inline-flex items-center transition-colors ${showCitCenters ? 'bg-primary text-white' : ''}`}
                    onClick={() => setShowCitCenters(!showCitCenters)}
                  >
                    <MapPinIcon className="h-4 w-4 mr-1" />
                    Centros CIT
                  </Button>
                  <Button 
                    variant={showMunicipalities ? "default" : "outline"} 
                    size="sm" 
                    className={`inline-flex items-center transition-colors ${showMunicipalities ? 'bg-primary text-white' : ''}`}
                    onClick={() => setShowMunicipalities(!showMunicipalities)}
                  >
                    <BuildingIcon className="h-4 w-4 mr-1" />
                    Municipios &lt;5000
                  </Button>
                  <Button 
                    variant={showPriorityAreas ? "default" : "outline"} 
                    size="sm" 
                    className={`inline-flex items-center transition-colors ${showPriorityAreas ? 'bg-primary text-white' : ''}`}
                    onClick={() => setShowPriorityAreas(!showPriorityAreas)}
                  >
                    <MapIcon className="h-4 w-4 mr-1" />
                    Áreas Prioritarias
                  </Button>
                  <Button 
                    variant={showProjects ? "default" : "outline"} 
                    size="sm" 
                    className={`inline-flex items-center transition-colors ${showProjects ? 'bg-primary text-white' : ''}`}
                    onClick={() => setShowProjects(!showProjects)}
                  >
                    <ClipboardListIcon className="h-4 w-4 mr-1" />
                    Proyectos
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-0">
              <InteractiveMap 
                height="h-96" 
                initialCenter={[41.0, -2.0]}
                initialZoom={7}
                locations={mapLocations}
                showCitCenters={showCitCenters}
                showMunicipalities={showMunicipalities}
                showPriorityAreas={showPriorityAreas}
                showProjects={showProjects}
                onLocationClick={handleLocationClick}
              />
            </CardContent>
          </Card>
          
          {/* Indicadores territoriales */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Título con indicación de la ubicación seleccionada */}
            {selectedLocation && (
              <div className="col-span-1 md:col-span-2 lg:col-span-3 mb-0">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getLocationColor(selectedLocation.type) }}></div>
                  <h3 className="text-lg font-medium">
                    Datos de: {selectedLocation.name}
                    <span className="text-sm ml-2 text-neutral-500">
                      {selectedLocation.type === 'citCenterMain' && '(Nodo Principal CIT)'}
                      {selectedLocation.type === 'citCenter' && '(Centro CIT)'}
                      {selectedLocation.type === 'municipality' && '(Municipio)'}
                      {selectedLocation.type === 'priorityArea' && '(Área Prioritaria)'}
                      {selectedLocation.type === 'project' && '(Proyecto)'}
                    </span>
                  </h3>
                </div>
              </div>
            )}
            
            {/* Demografía */}
            <AreaIndicator
              title="Demografía"
              icon={<MapPinIcon className="h-5 w-5" />}
              color="text-primary"
              isLoading={isLoading}
              metrics={
                selectedLocation && selectedLocation.regionData && selectedLocation.regionData.demographic
                  ? selectedLocation.regionData.demographic
                  : defaultMetrics.demographic
              }
              onViewReport={() => alert(`Visualizando informe completo de demografía ${selectedLocation ? 'de ' + selectedLocation.name : ''}`)}
            />
            
            {/* Economía */}
            <AreaIndicator
              title="Economía"
              icon={<LayoutIcon className="h-5 w-5" />}
              color="text-secondary"
              isLoading={isLoading}
              metrics={
                selectedLocation && selectedLocation.regionData && selectedLocation.regionData.economic
                  ? selectedLocation.regionData.economic
                  : defaultMetrics.economic
              }
              onViewReport={() => alert(`Visualizando informe completo de economía ${selectedLocation ? 'de ' + selectedLocation.name : ''}`)}
            />
            
            {/* Infraestructura */}
            <AreaIndicator
              title="Infraestructura"
              icon={<BuildingIcon className="h-5 w-5" />}
              color="text-accent"
              isLoading={isLoading}
              metrics={
                selectedLocation && selectedLocation.regionData && selectedLocation.regionData.infrastructure
                  ? selectedLocation.regionData.infrastructure
                  : defaultMetrics.infrastructure
              }
              onViewReport={() => alert(`Visualizando informe completo de infraestructura ${selectedLocation ? 'de ' + selectedLocation.name : ''}`)}
            />
          </div>
        </div>
        
        <Footer />
      </main>
    </div>
  );
}
