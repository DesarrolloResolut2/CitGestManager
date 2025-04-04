import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertDocumentSchema, insertProjectSchema, insertEventSchema, insertEventRegistrationSchema, insertStakeholderSchema, insertCitCenterSchema, insertMunicipalitySchema } from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // Configurar autenticación
  setupAuth(app);

  // Middleware para validar autenticación en rutas protegidas
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Autenticación requerida" });
    }
    next();
  };

  // Middleware para validar rol de administrador
  const requireAdmin = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated() || req.user.role !== "admin") {
      return res.status(403).json({ message: "Permisos insuficientes" });
    }
    next();
  };

  // Middleware para manejar errores de validación
  const validateRequest = (schema: any) => (req: any, res: any, next: any) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        return res.status(400).json({ message: validationError.message });
      }
      next(error);
    }
  };

  // Rutas para documentos
  app.get("/api/documents", async (req, res, next) => {
    try {
      const documents = await storage.getDocuments();
      res.json(documents);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/documents/:id", async (req, res, next) => {
    try {
      const document = await storage.getDocument(Number(req.params.id));
      if (!document) {
        return res.status(404).json({ message: "Documento no encontrado" });
      }
      res.json(document);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/documents", requireAuth, validateRequest(insertDocumentSchema), async (req, res, next) => {
    try {
      // Después de requireAuth, sabemos que req.user existe
      const document = await storage.createDocument({ 
        ...req.body, 
        uploadedBy: req.user!.id 
      });
      res.status(201).json(document);
    } catch (error) {
      next(error);
    }
  });

  // Rutas para centros CIT
  app.get("/api/cit-centers", async (req, res, next) => {
    try {
      const centers = await storage.getCITCenters();
      res.json(centers);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/cit-centers/:id", async (req, res, next) => {
    try {
      const center = await storage.getCITCenter(Number(req.params.id));
      if (!center) {
        return res.status(404).json({ message: "Centro CIT no encontrado" });
      }
      res.json(center);
    } catch (error) {
      next(error);
    }
  });
  
  // Ruta para obtener los miembros de equipo de un centro CIT
  app.get("/api/cit-centers/:id/team-members", async (req, res, next) => {
    try {
      const teamMembers = await storage.getCITCenterTeamMembers(Number(req.params.id));
      res.json(teamMembers);
    } catch (error) {
      next(error);
    }
  });
  
  // Ruta para obtener las alianzas de un centro CIT
  app.get("/api/cit-centers/:id/alliances", async (req, res, next) => {
    try {
      const alliances = await storage.getCITCenterAlliances(Number(req.params.id));
      res.json(alliances);
    } catch (error) {
      next(error);
    }
  });
  
  // Ruta para obtener las líneas de trabajo de un centro CIT
  app.get("/api/cit-centers/:id/work-lines", async (req, res, next) => {
    try {
      const workLines = await storage.getCITCenterWorkLines(Number(req.params.id));
      res.json(workLines);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/cit-centers", requireAdmin, validateRequest(insertCitCenterSchema), async (req, res, next) => {
    try {
      const center = await storage.createCITCenter(req.body);
      res.status(201).json(center);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/cit-centers/:id", requireAdmin, async (req, res, next) => {
    try {
      const center = await storage.updateCITCenter(Number(req.params.id), req.body);
      if (!center) {
        return res.status(404).json({ message: "Centro CIT no encontrado" });
      }
      res.json(center);
    } catch (error) {
      next(error);
    }
  });

  // Rutas para stakeholders
  app.get("/api/stakeholders", async (req, res, next) => {
    try {
      const stakeholders = await storage.getStakeholders();
      res.json(stakeholders);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/stakeholders/:id", async (req, res, next) => {
    try {
      const stakeholder = await storage.getStakeholder(Number(req.params.id));
      if (!stakeholder) {
        return res.status(404).json({ message: "Stakeholder no encontrado" });
      }
      res.json(stakeholder);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/stakeholders", requireAuth, validateRequest(insertStakeholderSchema), async (req, res, next) => {
    try {
      const stakeholder = await storage.createStakeholder(req.body);
      res.status(201).json(stakeholder);
    } catch (error) {
      next(error);
    }
  });

  // Rutas para proyectos
  app.get("/api/projects", async (req, res, next) => {
    try {
      if (req.query.status) {
        const projects = await storage.getProjectsWithStatus(req.query.status as string);
        return res.json(projects);
      }
      
      if (req.query.exemplary === 'true') {
        const projects = await storage.getExemplaryProjects();
        return res.json(projects);
      }
      
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/projects/:id", async (req, res, next) => {
    try {
      const project = await storage.getProject(Number(req.params.id));
      if (!project) {
        return res.status(404).json({ message: "Proyecto no encontrado" });
      }
      res.json(project);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/projects", requireAuth, validateRequest(insertProjectSchema), async (req, res, next) => {
    try {
      const project = await storage.createProject(req.body);
      res.status(201).json(project);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/projects/:id", requireAuth, async (req, res, next) => {
    try {
      const project = await storage.updateProject(Number(req.params.id), req.body);
      if (!project) {
        return res.status(404).json({ message: "Proyecto no encontrado" });
      }
      res.json(project);
    } catch (error) {
      next(error);
    }
  });

  // Rutas para eventos
  app.get("/api/events", async (req, res, next) => {
    try {
      if (req.query.upcoming === 'true') {
        const events = await storage.getUpcomingEvents();
        return res.json(events);
      }
      
      if (req.query.citCenterId) {
        const events = await storage.getEventsByCITCenter(Number(req.query.citCenterId));
        return res.json(events);
      }
      
      if (req.query.node === 'true') {
        const events = await storage.getNodeEvents();
        return res.json(events);
      }
      
      const events = await storage.getEvents();
      res.json(events);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/events/:id", async (req, res, next) => {
    try {
      const event = await storage.getEvent(Number(req.params.id));
      if (!event) {
        return res.status(404).json({ message: "Evento no encontrado" });
      }
      res.json(event);
    } catch (error) {
      next(error);
    }
  });

  app.patch("/api/events/:id", requireAuth, async (req, res, next) => {
    try {
      const eventId = Number(req.params.id);
      const event = await storage.getEvent(eventId);
      
      if (!event) {
        return res.status(404).json({ message: "Evento no encontrado" });
      }
      
      // Verificar si el usuario tiene permisos para editar el evento
      if (event.organizerId !== req.user!.id && req.user!.role !== 'admin') {
        return res.status(403).json({ 
          message: "No tienes permisos para editar este evento" 
        });
      }
      
      // Convertimos explícitamente los campos a los tipos correctos
      const eventData = {
        ...req.body,
        // No modificamos el organizerId al editar
        // Convertimos la fecha ISO a objeto Date si se proporciona
        eventDate: req.body.eventDate ? new Date(req.body.eventDate) : undefined,
        // Convertimos los números correctamente si se proporcionan
        capacity: req.body.capacity ? Number(req.body.capacity) : undefined,
        duration: req.body.duration ? Number(req.body.duration) : undefined,
        // Aseguramos que citCenterId sea null o un número
        citCenterId: req.body.citCenterId === 0 || req.body.citCenterId === "0" ? 
                     null : 
                     req.body.citCenterId ? Number(req.body.citCenterId) : undefined
      };
      
      console.log("Actualizando evento con datos:", eventData);
      
      const updatedEvent = await storage.updateEvent(eventId, eventData);
      res.json(updatedEvent);
    } catch (error) {
      console.error("Error al actualizar evento:", error);
      next(error);
    }
  });
  
  // Endpoint para eliminar eventos
  app.delete("/api/events/:id", requireAuth, async (req, res, next) => {
    try {
      const eventId = Number(req.params.id);
      const event = await storage.getEvent(eventId);
      
      if (!event) {
        return res.status(404).json({ message: "Evento no encontrado" });
      }
      
      // Verificar si el usuario tiene permisos para eliminar el evento
      if (event.organizerId !== req.user!.id && req.user!.role !== 'admin') {
        return res.status(403).json({ 
          message: "No tienes permisos para eliminar este evento" 
        });
      }
      
      console.log(`Eliminando evento con ID: ${eventId}`);
      
      const success = await storage.deleteEvent(eventId);
      
      if (!success) {
        return res.status(500).json({ message: "Error al eliminar el evento" });
      }
      
      res.status(200).json({ message: "Evento eliminado correctamente" });
    } catch (error) {
      console.error("Error al eliminar evento:", error);
      next(error);
    }
  });

  app.post("/api/events", requireAuth, async (req, res, next) => {
    try {
      // Eliminamos temporalmente la validación ZOD automática y hacemos validación manual
      // para resolver el problema con la fecha
      
      // Aseguramos que los campos requeridos estén presentes
      const { title, description, location, eventDate } = req.body;
      
      if (!title || !description || !location || !eventDate) {
        return res.status(400).json({ 
          message: "Faltan campos requeridos (título, descripción, ubicación o fecha)" 
        });
      }
      
      // Convertimos explícitamente los campos a los tipos correctos
      const eventData = {
        ...req.body,
        organizerId: req.user!.id,
        // Convertimos la fecha ISO a objeto Date
        eventDate: new Date(eventDate),
        // Convertimos los números correctamente
        capacity: req.body.capacity ? Number(req.body.capacity) : null,
        duration: req.body.duration ? Number(req.body.duration) : null,
        // Aseguramos que citCenterId sea null o un número
        citCenterId: req.body.citCenterId === 0 || req.body.citCenterId === "0" ? 
                    null : 
                    req.body.citCenterId ? Number(req.body.citCenterId) : null
      };
      
      console.log("Creando evento con datos:", eventData);
      
      const event = await storage.createEvent(eventData);
      res.status(201).json(event);
    } catch (error) {
      console.error("Error al crear evento:", error);
      next(error);
    }
  });

  // Rutas para inscripciones a eventos
  app.get("/api/events/:eventId/registrations", async (req, res, next) => {
    try {
      const registrations = await storage.getEventRegistrations(Number(req.params.eventId));
      res.json(registrations);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/events/:eventId/registrations", requireAuth, validateRequest(insertEventRegistrationSchema), async (req, res, next) => {
    try {
      const eventId = Number(req.params.eventId);
      const event = await storage.getEvent(eventId);
      if (!event) {
        return res.status(404).json({ message: "Evento no encontrado" });
      }
      
      const registration = await storage.createEventRegistration({
        ...req.body,
        eventId,
        userId: req.user!.id
      });
      res.status(201).json(registration);
    } catch (error) {
      next(error);
    }
  });

  // Rutas para municipios
  app.get("/api/municipalities", async (req, res, next) => {
    try {
      if (req.query.strategic === 'true') {
        const municipalities = await storage.getStrategicMunicipalities();
        return res.json(municipalities);
      }
      
      const municipalities = await storage.getMunicipalities();
      res.json(municipalities);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/municipalities/:id", async (req, res, next) => {
    try {
      const municipality = await storage.getMunicipality(Number(req.params.id));
      if (!municipality) {
        return res.status(404).json({ message: "Municipio no encontrado" });
      }
      res.json(municipality);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/municipalities", requireAdmin, validateRequest(insertMunicipalitySchema), async (req, res, next) => {
    try {
      const municipality = await storage.createMunicipality(req.body);
      res.status(201).json(municipality);
    } catch (error) {
      next(error);
    }
  });

  // Ruta para obtener métricas resumidas para el dashboard
  app.get("/api/dashboard-metrics", async (req, res, next) => {
    try {
      const projects = await storage.getProjects();
      const activeProjects = projects.filter(p => p.status === "activo").length;
      
      const municipalities = await storage.getMunicipalities();
      const strategicMunicipalities = municipalities.filter(m => m.isStrategic).length;
      const smallMunicipalities = municipalities.filter(m => m.population !== null && m.population < 5000).length;
      
      const upcomingEvents = await storage.getUpcomingEvents();
      
      const stakeholders = await storage.getStakeholders();
      const activeStakeholders = stakeholders.filter(s => s.isActive).length;
      
      const centers = await storage.getCITCenters();
      
      res.json({
        activeProjects,
        totalMunicipalities: municipalities.length,
        strategicMunicipalities,
        smallMunicipalities,
        upcomingEventsCount: upcomingEvents.length,
        activeStakeholders,
        citCentersCount: centers.length
      });
    } catch (error) {
      next(error);
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
