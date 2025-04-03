import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, MapPin, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [_, navigate] = useLocation();

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background">
      <div className="w-full max-w-lg mx-auto px-4">
        <Card className="border-none shadow-card overflow-hidden">
          <CardContent className="relative p-8 flex flex-col items-center text-center">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-primary-dark"></div>

            <div className="h-20 w-20 rounded-full bg-destructive-light flex items-center justify-center mb-6">
              <AlertCircle className="h-10 w-10 text-destructive" />
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
              Página no encontrada
            </h1>

            <div className="h-1 w-16 bg-primary/20 rounded-full my-4"></div>

            <p className="text-lg text-muted-foreground max-w-md">
              Lo sentimos, la página que estás buscando no existe o ha sido movida a otra ubicación.
            </p>

            <div className="flex items-center justify-center text-sm text-muted-foreground mt-6 gap-1">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="text-primary-dark font-medium">Error 404</span>
            </div>
          </CardContent>

          <CardFooter className="bg-muted/30 px-8 py-4 flex justify-center">
            <Button 
              onClick={() => navigate("/")}
              className="btn-gradient"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al Dashboard
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
