import { useQuery } from "@tanstack/react-query";
import { 
  ClipboardListIcon, 
  BuildingIcon, 
  CalendarIcon, 
  UsersIcon, 
  TrendingUpIcon 
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type DashboardMetrics = {
  activeProjects: number;
  totalMunicipalities: number;
  strategicMunicipalities: number;
  smallMunicipalities: number;
  upcomingEventsCount: number;
  activeStakeholders: number;
  citCentersCount: number;
};

export function DashboardCards() {
  const { data: metrics, isLoading, isError } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard-metrics"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="card-shadow">
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div className="w-3/4">
                  <Skeleton className="h-4 w-28 mb-2" />
                  <Skeleton className="h-8 w-16" />
                </div>
                <Skeleton className="h-10 w-10 rounded-full" />
              </div>
              <div className="mt-4">
                <Skeleton className="h-4 w-36" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (isError || !metrics) {
    return (
      <div className="text-center p-4 text-neutral-500">
        Error al cargar las métricas del dashboard
      </div>
    );
  }

  const cards = [
    {
      title: "Proyectos Activos",
      value: metrics.activeProjects,
      icon: <ClipboardListIcon className="h-5 w-5 text-primary" />,
      trend: { value: "8%", isPositive: true, text: "respecto al trimestre anterior" },
      bgColor: "bg-primary-light bg-opacity-10",
    },
    {
      title: "Municipios Cubiertos",
      value: metrics.totalMunicipalities,
      icon: <BuildingIcon className="h-5 w-5 text-secondary" />,
      trend: { value: "12%", isPositive: true, text: "respecto al trimestre anterior" },
      bgColor: "bg-secondary-light bg-opacity-10",
    },
    {
      title: "Eventos Programados",
      value: metrics.upcomingEventsCount,
      icon: <CalendarIcon className="h-5 w-5 text-accent" />,
      trend: { text: "Próximo evento: 12/10/2023" },
      bgColor: "bg-accent-light bg-opacity-10",
    },
    {
      title: "Stakeholders Activos",
      value: metrics.activeStakeholders,
      icon: <UsersIcon className="h-5 w-5 text-destructive" />,
      trend: { value: "5%", isPositive: true, text: "respecto al trimestre anterior" },
      bgColor: "bg-destructive bg-opacity-10",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <Card key={index} className="card-shadow">
          <CardContent className="p-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-neutral-600">{card.title}</p>
                <p className="text-2xl font-medium mt-1">{card.value}</p>
              </div>
              <div className={`${card.bgColor} p-2 rounded-full`}>
                {card.icon}
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              {card.trend.value && (
                <span className={`flex items-center ${card.trend.isPositive ? 'text-green-500' : 'text-red-500'}`}>
                  <TrendingUpIcon className={`h-4 w-4 mr-1 ${!card.trend.isPositive && 'rotate-180'}`} />
                  {card.trend.value}
                </span>
              )}
              <span className="text-neutral-500 ml-2">{card.trend.text}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
