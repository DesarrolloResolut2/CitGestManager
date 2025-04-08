import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  ClipboardCheckIcon, 
  BuildingIcon, 
  CalendarIcon, 
  UsersIcon, 
  TrendingUpIcon,
  TrendingDownIcon,
  ArrowRightIcon,
  BarChart3Icon,
  MapPinIcon,
  AlertCircleIcon
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type DashboardMetrics = {
  activeProjects: number;
  totalMunicipalities: number;
  strategicMunicipalities: number;
  smallMunicipalities: number;
  upcomingEventsCount: number;
  activeStakeholders: number;
  citCentersCount: number;
};

// Skeleton moderno para las tarjetas
const CardSkeleton = () => (
  <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300">
    <div className="p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-24" />
        </div>
        <Skeleton className="h-14 w-14 rounded-full" />
      </div>
      <div className="mt-6">
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
    </div>
    <div className="px-6 py-4 bg-gray-50">
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-6 w-6 rounded-full" />
      </div>
    </div>
  </div>
);

// Componente moderno y elegante para el estado de error
const ErrorState = () => (
  <div className="text-center p-8 bg-white rounded-xl border border-gray-100 shadow-lg">
    <div className="bg-red-50 mx-auto w-20 h-20 flex items-center justify-center rounded-full mb-4">
      <AlertCircleIcon className="h-10 w-10 text-red-400" />
    </div>
    <h3 className="text-xl font-semibold text-gray-800 mb-2">No se pudieron cargar los datos</h3>
    <p className="text-gray-500 max-w-sm mx-auto">Hubo un problema al obtener la información del dashboard. Intenta recargar la página.</p>
  </div>
);

export function DashboardCards() {
  const [_, navigate] = useLocation();
  const { user } = useAuth();
  const { data: metrics, isLoading, isError } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard-metrics"],
  });

  // Consulta para obtener el centro CIT del usuario actual
  const { data: citCenter } = useQuery<any>({
    queryKey: ["/api/cit-centers", user?.citCenterId],
    enabled: !!user?.citCenterId
  });

  // Consulta para obtener proyectos activos, en planificación y completados
  const { data: projectsActivos } = useQuery<any[]>({
    queryKey: ["/api/projects-by-status-activo"],
    queryFn: async () => {
      const response = await fetch('/api/projects?status=activo');
      if (!response.ok) {
        throw new Error('Error al cargar proyectos activos');
      }
      return response.json();
    }
  });
  
  const { data: projectsPlanificacion } = useQuery<any[]>({
    queryKey: ["/api/projects-by-status-planificacion"],
    queryFn: async () => {
      const response = await fetch('/api/projects?status=planificación');
      if (!response.ok) {
        throw new Error('Error al cargar proyectos en planificación');
      }
      return response.json();
    }
  });
  
  const { data: projectsCompletados } = useQuery<any[]>({
    queryKey: ["/api/projects-by-status-completado"],
    queryFn: async () => {
      const response = await fetch('/api/projects?status=completado');
      if (!response.ok) {
        throw new Error('Error al cargar proyectos completados');
      }
      return response.json();
    }
  });
  
  // Consulta para obtener acciones CIT
  const { data: citActions } = useQuery<any[]>({
    queryKey: ["/api/cit-actions"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (isError || !metrics) {
    return <ErrorState />;
  }

  // Calculamos el total de proyectos
  const totalProyectos = (projectsActivos?.length || 0) + 
                        (projectsPlanificacion?.length || 0) + 
                        (projectsCompletados?.length || 0);

  // Definición moderna de tarjetas con datos reales
  const cards = [
    {
      title: "Proyectos",
      value: totalProyectos || metrics.activeProjects, // Total de proyectos
      icon: <ClipboardCheckIcon className="h-8 w-8" />,
      colors: {
        bgGradient: "from-blue-500 to-indigo-600",
        iconBg: "bg-white/20",
        textColor: "text-white",
        accentColor: "bg-blue-400"
      },
      trend: { 
        value: projectsActivos?.length || "0", 
        isPositive: true, 
        text: `en ejecución, ${projectsPlanificacion?.length || "0"} en planificación` 
      },
      linkTo: "/projects", // Enlace a la sección de proyectos
    },
    {
      title: "Territorios Cubiertos",
      value: metrics.citCentersCount, // Relacionado con el número de CITs
      icon: <MapPinIcon className="h-8 w-8" />,
      colors: {
        bgGradient: "from-purple-500 to-pink-600",
        iconBg: "bg-white/20",
        textColor: "text-white",
        accentColor: "bg-purple-400"
      },
      trend: { 
        value: metrics.strategicMunicipalities.toString(),
        isPositive: true, 
        text: "municipios estratégicos" 
      },
      linkTo: "/territory", // Enlace a la sección de territorio
    },
    {
      title: "Acciones CIT", 
      value: citActions?.length || metrics.upcomingEventsCount,
      icon: <CalendarIcon className="h-8 w-8" />,
      colors: {
        bgGradient: "from-amber-500 to-orange-600",
        iconBg: "bg-white/20",
        textColor: "text-white",
        accentColor: "bg-amber-400"
      },
      trend: { text: "Iniciativas territoriales activas" },
      linkTo: "/cit-actions", // Enlace a la sección de acciones CIT
    },
    {
      title: user?.citCenterId && citCenter ? 
        `CIT ${citCenter.name}` : // Nombre del CIT para usuarios con CIT asignado
        "Centros CIT", // Título genérico para admin o usuarios sin CIT asignado
      value: metrics.citCentersCount, // Centros de Innovación Territorial
      icon: <BuildingIcon className="h-8 w-8" />,
      colors: {
        bgGradient: "from-emerald-500 to-teal-600",
        iconBg: "bg-white/20",
        textColor: "text-white",
        accentColor: "bg-emerald-400"
      },
      trend: { 
        text: user?.citCenterId && citCenter ? 
          "Centro de Innovación asignado" : // Descripción para usuarios con CIT asignado 
          "Red de Centros de Innovación Territorial" // Descripción genérica
      },
      linkTo: "/governance", // Enlace a la sección de gobernanza/centros
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <div 
          key={index} 
          className={cn(
            "rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer",
            "bg-gradient-to-br", 
            card.colors.bgGradient
          )}
          onClick={() => navigate(card.linkTo || '/')}
        >
          <div className="p-6">
            {/* Header con contador */}
            <div className="flex justify-between items-start">
              <div>
                <h3 className={cn("font-medium text-sm opacity-90", card.colors.textColor)}>
                  {card.title}
                </h3>
                <div className="flex items-center mt-1">
                  <p className={cn("text-3xl font-bold", card.colors.textColor)}>
                    {card.value}
                  </p>
                  <div className={cn("ml-2 px-2 py-1 rounded-full text-xs font-semibold", "bg-white/20 text-white")}>
                    <span>total</span>
                  </div>
                </div>
              </div>
              <div className={cn("p-3 rounded-full", card.colors.iconBg)}>
                {card.icon}
              </div>
            </div>
            
            {/* Indicador de tendencia */}
            <div className="mt-6 flex items-center space-x-2">
              {card.trend.value && (
                <div className={cn(
                  "flex items-center text-xs font-semibold px-2 py-1 rounded-full",
                  card.trend.isPositive ? "bg-white/20 text-white" : "bg-red-500/20 text-white"
                )}>
                  {card.trend.isPositive ? (
                    <TrendingUpIcon className="h-3 w-3 mr-1" />
                  ) : (
                    <TrendingDownIcon className="h-3 w-3 mr-1" />
                  )}
                  {card.trend.value}
                </div>
              )}
              <span className={cn("text-xs opacity-80", card.colors.textColor)}>
                {card.trend.text}
              </span>
            </div>
          </div>
          
          {/* Barra de acción */}
          <div className="flex justify-between items-center p-3 bg-black/10">
            <span className={cn("text-xs font-semibold px-3 py-1 rounded-full", "bg-white/20 text-white")}>
              {card.title === "Proyectos" ? "3 categorías" : 
               card.title === "Acciones CIT" ? "acciones activas" : 
               card.title === "Territorios Cubiertos" ? "municipios" : "centros"}
            </span>
            <button 
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
              onClick={(e) => {
                e.stopPropagation();
                navigate(card.linkTo || '/');
              }}
            >
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
