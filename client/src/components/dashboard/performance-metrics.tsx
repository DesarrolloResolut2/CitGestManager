import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type PerformanceMetric = {
  label: string;
  value: number;
  color: string;
};

type PerformanceMetricsProps = {
  metrics?: PerformanceMetric[];
  isLoading?: boolean;
};

export function PerformanceMetrics({ 
  metrics, 
  isLoading = false
}: PerformanceMetricsProps) {
  // Datos predeterminados en caso de que no se proporcionen métricas
  const defaultMetrics: PerformanceMetric[] = [
    { label: "Progreso de proyectos", value: 76, color: "bg-primary" },
    { label: "Cobertura territorial", value: 62, color: "bg-blue-500" },
    { label: "Participación stakeholders", value: 45, color: "bg-indigo-500" }
  ];

  const metricsToShow = metrics || defaultMetrics;

  return (
    <div className="py-2 px-4">
      <div className="space-y-3">
        {isLoading ? (
          // Skeleton loader para métricas de rendimiento
          [...Array(3)].map((_, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-3 w-6" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          ))
        ) : (
          metricsToShow.map((metric, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-1">
                <p className="text-xs text-neutral-600">{metric.label}</p>
                <p className="text-xs font-medium">{metric.value}%</p>
              </div>
              <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className={cn("h-full rounded-full", metric.color)}
                  style={{ width: `${metric.value}%` }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
