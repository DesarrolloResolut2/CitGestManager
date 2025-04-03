import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [_, navigate] = useLocation();

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gray-50">
      <div className="w-full max-w-md mx-auto px-4">
        <Card className="border border-gray-200 rounded-md shadow-sm overflow-hidden">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <div className="h-16 w-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>

            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Página no encontrada
            </h1>

            <p className="text-base text-gray-700 mt-2 mb-4 max-w-md">
              Lo sentimos, la página que estás buscando no existe o ha sido movida a otra ubicación.
            </p>

            <div className="text-sm text-gray-500 mt-2 mb-4">
              Error 404
            </div>
          </CardContent>

          <CardFooter className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-center">
            <button 
              onClick={() => navigate("/")}
              className="btn-primary btn-md"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al Dashboard
            </button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
