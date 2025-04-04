import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Tooltip, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Solucionar el problema de los iconos de Leaflet
// Este código se ejecuta solo en el lado del cliente
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Componente para centrar el mapa en una ubicación específica
function SetViewOnLoad({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

// Definición de tipos
export type MapLocation = {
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

type InteractiveMapProps = {
  height?: string;
  initialCenter?: [number, number];
  initialZoom?: number;
  locations?: MapLocation[];
  showCitCenters?: boolean;
  showMunicipalities?: boolean;
  showPriorityAreas?: boolean;
  showProjects?: boolean;
  onLocationClick?: (location: MapLocation) => void;
};

export function InteractiveMap({
  height = 'h-96',
  initialCenter = [40.416775, -3.70379], // Centro de España por defecto
  initialZoom = 6,
  locations = [],
  showCitCenters = true,
  showMunicipalities = true,
  showPriorityAreas = true,
  showProjects = true,
  onLocationClick
}: InteractiveMapProps) {
  const [center, setCenter] = useState<[number, number]>(initialCenter);
  const [zoom, setZoom] = useState(initialZoom);
  
  // Filtro de ubicaciones según los tipos seleccionados
  const filteredLocations = locations.filter(location => {
    if ((location.type === 'citCenter' || location.type === 'citCenterMain') && !showCitCenters) return false;
    if (location.type === 'municipality' && !showMunicipalities) return false;
    if (location.type === 'priorityArea' && !showPriorityAreas) return false;
    if (location.type === 'project' && !showProjects) return false;
    return true;
  });

  // Colores según el tipo de ubicación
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
  
  return (
    <div className={`${height} relative rounded-lg overflow-hidden border border-neutral-200`}>
      <MapContainer 
        center={center} 
        zoom={zoom} 
        style={{ height: '100%', width: '100%', borderRadius: '0.5rem' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <SetViewOnLoad center={center} zoom={zoom} />
        
        {/* Renderizar marcadores y áreas prioritarias */}
        {filteredLocations.map(location => {
          if (location.type === 'priorityArea') {
            // Renderizar como CircleMarker para áreas prioritarias
            return (
              <CircleMarker
                key={location.id}
                center={location.position}
                radius={15}
                pathOptions={{ fillColor: getLocationColor(location.type), color: getLocationColor(location.type), fillOpacity: 0.3 }}
              >
                <Tooltip permanent>{location.name}</Tooltip>
                <Popup>
                  <div>
                    <h3 className="font-medium">{location.name}</h3>
                    <p className="text-sm">{location.description || 'Área prioritaria de intervención'}</p>
                  </div>
                </Popup>
              </CircleMarker>
            );
          } else {
            // Tamaños de marcadores según tipo
            const getMarkerSize = () => {
              if (location.type === 'citCenterMain') return 24;
              if (location.type === 'citCenter') return 16;
              return 12; // Tamaño para otros tipos
            };
            
            const size = getMarkerSize();
            const halfSize = size / 2;
            
            // Renderizar como Marker para otros tipos
            return (
              <Marker
                key={location.id}
                position={location.position}
                eventHandlers={{
                  click: () => {
                    if (onLocationClick) {
                      onLocationClick(location);
                    }
                  }
                }}
                icon={L.divIcon({
                  className: 'custom-div-icon',
                  html: `<div style="background-color: ${getLocationColor(location.type)}; width: ${size}px; height: ${size}px; border-radius: 50%; border: 2px solid white;"></div>`,
                  iconSize: [size, size],
                  iconAnchor: [halfSize, halfSize]
                })}
              >
                <Tooltip permanent={false}>{location.name}</Tooltip>
              </Marker>
            );
          }
        })}
      </MapContainer>
      
      {/* Leyenda */}
      <div className="absolute bottom-4 right-4 bg-white p-2 rounded-md shadow-md z-[1000] text-xs">
        <div className="font-medium mb-1">Leyenda</div>
        {showCitCenters && (
          <>
            <div className="flex items-center mb-1">
              <span className="w-3 h-3 mr-1 inline-block rounded-full" style={{ backgroundColor: getLocationColor('citCenterMain') }}></span>
              <span>Nodo Principal CIT</span>
            </div>
            <div className="flex items-center mb-1">
              <span className="w-3 h-3 mr-1 inline-block rounded-full" style={{ backgroundColor: getLocationColor('citCenter') }}></span>
              <span>Centros CIT</span>
            </div>
          </>
        )}
        {showMunicipalities && (
          <div className="flex items-center mb-1">
            <span className="w-3 h-3 mr-1 inline-block rounded-full" style={{ backgroundColor: getLocationColor('municipality') }}></span>
            <span>Municipios &lt;5000</span>
          </div>
        )}
        {showPriorityAreas && (
          <div className="flex items-center mb-1">
            <span className="w-3 h-3 mr-1 inline-block rounded-full" style={{ backgroundColor: getLocationColor('priorityArea') }}></span>
            <span>Áreas prioritarias</span>
          </div>
        )}
        {showProjects && (
          <div className="flex items-center">
            <span className="w-3 h-3 mr-1 inline-block rounded-full" style={{ backgroundColor: getLocationColor('project') }}></span>
            <span>Proyectos</span>
          </div>
        )}
      </div>
    </div>
  );
}