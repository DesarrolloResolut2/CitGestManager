import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { insertDemoDocuments } from "./demoDocuments";
import { createTeruelUser } from "./demoUser";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    console.error("Error en la aplicación:", err);
    // No lanzamos el error de nuevo para evitar que la aplicación se bloquee
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  
  // Forzamos el modo de desarrollo para usar setupVite
  app.set("env", "development");
  console.log("Entorno de la aplicación:", app.get("env"));
  
  if (app.get("env") === "development") {
    await setupVite(app, server);
    console.log("Configuración de desarrollo (Vite) aplicada correctamente");
  } else {
    console.log("Configuración de producción (Static) aplicada");
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
    
    // Insertar documentos de demostración
    insertDemoDocuments().catch(err => {
      console.error("Error al insertar documentos de demostración:", err);
    });
    
    // Crear usuario de prueba para CIT Teruel
    createTeruelUser().catch(err => {
      console.error("Error al crear usuario de prueba para CIT Teruel:", err);
    });
  });
})();
