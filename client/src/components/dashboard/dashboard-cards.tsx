import { useQuery } from "@tanstack/react-query";
import { 
  ClipboardCheckIcon, 
  BuildingIcon, 
  CalendarIcon, 
  UsersIcon, 
  TrendingUpIcon,
  TrendingDownIcon,
  ArrowRightIcon,
  BarChart3Icon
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

const CardSkeleton = () => (
  <Card className="overflow-hidden border-slate-200 hover:border-slate-300 transition-all duration-300 shadow-sm hover:shadow">
    <CardContent className="p-0">
      <div className="p-5">
        <div className="flex justify-between items-start">
          <div className="w-3/4 space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-16" />
          </div>
          <Skeleton className="h-12 w-12 rounded-xl" />
        </div>
      </div>
      <div className="h-1.5 w-full bg-slate-100">
        <Skeleton className="h-full w-2/3" />
      </div>
      <div className="px-5 py-3 bg-slate-50 border-t border-slate-100">
        <Skeleton className="h-4 w-36" />
      </div>
    </CardContent>
  </Card>
);

export function DashboardCards() {
  const { data: metrics, isLoading, isError } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard-metrics"],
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
    return (
      <div className="text-center p-6 text-slate-500 bg-slate-50 rounded-lg border border-slate-200">
        <BarChart3Icon className="h-12 w-12 mx-auto text-slate-400 mb-3" />
        <h3 className="text-lg font-medium text-slate-700 mb-1">Error al cargar las métricas</h3>
        <p className="text-sm">No se pudo obtener la información del panel de control</p>
      </div>
    );
  }

  const cards = [
    {
      title: "Proyectos Activos",
      value: metrics.activeProjects,
      iconClass: "text-blue-600 bg-blue-100",
      icon: <ClipboardCheckIcon className="h-6 w-6" />,
      progress: 75,
      progressColor: "bg-blue-500",
      trend: { value: "8%", isPositive: true, text: "respecto al trimestre anterior" },
    },
    {
      title: "Municipios Cubiertos",
      value: metrics.totalMunicipalities,
      iconClass: "text-indigo-600 bg-indigo-100",
      icon: <BuildingIcon className="h-6 w-6" />,
      progress: 62,
      progressColor: "bg-indigo-500",
      trend: { value: "12%", isPositive: true, text: "respecto al trimestre anterior" },
    },
    {
      title: "Eventos Programados",
      value: metrics.upcomingEventsCount,
      iconClass: "text-amber-600 bg-amber-100",
      icon: <CalendarIcon className="h-6 w-6" />,
      progress: 45,
      progressColor: "bg-amber-500",
      trend: { text: "Próximo evento: 12/10/2023" },
    },
    {
      title: "Stakeholders Activos",
      value: metrics.activeStakeholders,
      iconClass: "text-emerald-600 bg-emerald-100",
      icon: <UsersIcon className="h-6 w-6" />,
      progress: 58,
      progressColor: "bg-emerald-500",
      trend: { value: "5%", isPositive: true, text: "respecto al trimestre anterior" },
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <Card 
          key={index} 
          className="overflow-hidden border-slate-200 hover:border-slate-300 transition-all duration-300 shadow-sm hover:shadow group"
        >
          <CardContent className="p-0">
            {/* Contenido principal */}
            <div className="p-5">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.title}</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{card.value}</p>
                </div>
                <div className={cn(
                  "p-3 rounded-xl transition-transform duration-300 group-hover:scale-110",
                  card.iconClass
                )}>
                  {card.icon}
                </div>
              </div>
            </div>

            {/* Barra de progreso */}
            <div className="h-1.5 w-full bg-slate-100">
              <div 
                className={cn("h-full transition-all duration-700 ease-out", card.progressColor)} 
                style={{ width: `${card.progress}%` }}
              />
            </div>

            {/* Footer */}
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center text-sm">
                {card.trend.value ? (
                  <span className={cn(
                    "flex items-center font-medium",
                    card.trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
                  )}>
                    {card.trend.isPositive ? (
                      <TrendingUpIcon className="h-4 w-4 mr-1" />
                    ) : (
                      <TrendingDownIcon className="h-4 w-4 mr-1" />
                    )}
                    {card.trend.value}
                  </span>
                ) : null}
                <span className="text-slate-500 text-xs ml-2">{card.trend.text}</span>
              </div>
              <button className="text-primary hover:text-primary/80 transition-colors">
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
