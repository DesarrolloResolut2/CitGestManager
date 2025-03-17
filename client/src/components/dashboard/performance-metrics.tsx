import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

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
    { label: "Cobertura territorial", value: 62, color: "bg-secondary" },
    { label: "Participación stakeholders", value: 45, color: "bg-accent" }
  ];

  const metricsToShow = metrics || defaultMetrics;

  return (
    <Card className="card-shadow">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-heading">Rendimiento</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          // Skeleton loader para métricas de rendimiento
          [...Array(3)].map((_, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-8" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
            </div>
          ))
        ) : (
          metricsToShow.map((metric, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-1">
                <p className="text-sm text-neutral-600">{metric.label}</p>
                <p className="text-sm font-medium">{metric.value}%</p>
              </div>
              <Progress value={metric.value} className="h-2" indicatorClassName={metric.color} />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
