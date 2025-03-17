import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPlaceholder } from "@/components/ui/map-placeholder";
import { Skeleton } from "@/components/ui/skeleton";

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

  return (
    <Card className="card-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-heading">Vista Territorial</CardTitle>
          <Link href="/territorio">
            <a className="text-primary text-sm hover:underline">Vista completa</a>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <MapPlaceholder height="h-80" />
        
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
          {isLoading ? (
            // Skeleton loader para métricas territoriales
            [...Array(4)].map((_, index) => (
              <div key={index} className="p-2 bg-neutral-100 rounded">
                <Skeleton className="h-3 w-16 mx-auto mb-1" />
                <Skeleton className="h-5 w-10 mx-auto" />
              </div>
            ))
          ) : (
            <>
              <div className="p-2 bg-neutral-100 rounded">
                <p className="text-xs text-neutral-600">Centros CIT</p>
                <p className="font-medium">{metrics?.citCentersCount || 6}</p>
              </div>
              <div className="p-2 bg-neutral-100 rounded">
                <p className="text-xs text-neutral-600">Municipios</p>
                <p className="font-medium">{metrics?.totalMunicipalities || 47}</p>
              </div>
              <div className="p-2 bg-neutral-100 rounded">
                <p className="text-xs text-neutral-600">Municipios &lt;5000 hab.</p>
                <p className="font-medium">{metrics?.smallMunicipalities || 32}</p>
              </div>
              <div className="p-2 bg-neutral-100 rounded">
                <p className="text-xs text-neutral-600">Áreas Prioritarias</p>
                <p className="font-medium">{metrics?.strategicMunicipalities || 8}</p>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
