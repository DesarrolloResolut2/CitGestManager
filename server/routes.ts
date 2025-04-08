import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

// Importing hashPassword function from auth.ts 
// We're reimplementing it here to avoid circular dependencies
const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}
import { 
  insertDocumentSchema, insertProjectSchema, insertEventSchema, 
  insertEventRegistrationSchema, insertStakeholderSchema, 
  insertCitCenterSchema, insertMunicipalitySchema,
  insertSupportTicketSchema, insertSurveySchema, insertSurveyQuestionSchema,
  insertSurveyResponseSchema, insertSurveyAnswerSchema, insertCitActionSchema,
  insertUserSchema
} from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { 
  calculateResponseTimeMetrics, calculateFCRMetrics, calculateTicketsByChannel 
} from "./supportLogic";
import { 
  getSurveyResults, calculateNPS, calculateOverallSatisfaction 
} from "./surveyLogic";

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
    if (!req.isAuthenticated() || !req.user || req.user.role !== "admin") {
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

  // =========================================
  // NUEVAS RUTAS: SISTEMA DE ATENCIÓN AL USUARIO
  // =========================================

  // Middleware para roles de soporte
  const requireSupportRole = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated() || !req.user || 
        (req.user.role !== "admin" && req.user.role !== "support")) {
      return res.status(403).json({ message: "Permisos insuficientes" });
    }
    next();
  };

  // Rutas para tickets de soporte
  app.get("/api/support/tickets", requireSupportRole, async (req, res, next) => {
    try {
      // Obtener tickets con posibles filtros
      if (req.query.status) {
        const tickets = await storage.getSupportTicketsByStatus(req.query.status as string);
        return res.json(tickets);
      }

      if (req.query.assignedTo) {
        const tickets = await storage.getSupportTicketsByAssignedTo(Number(req.query.assignedTo));
        return res.json(tickets);
      }

      if (req.query.channel) {
        const tickets = await storage.getSupportTicketsByChannel(req.query.channel as string);
        return res.json(tickets);
      }

      // Si no hay filtros, obtener todos
      const tickets = await storage.getSupportTickets();
      res.json(tickets);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/support/tickets/:id", requireSupportRole, async (req, res, next) => {
    try {
      const ticket = await storage.getSupportTicket(Number(req.params.id));
      if (!ticket) {
        return res.status(404).json({ message: "Ticket no encontrado" });
      }
      res.json(ticket);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/support/tickets/code/:ticketId", async (req, res, next) => {
    try {
      const ticket = await storage.getSupportTicketByTicketId(req.params.ticketId);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket no encontrado" });
      }
      res.json(ticket);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/support/tickets", validateRequest(insertSupportTicketSchema), async (req, res, next) => {
    try {
      // Si está autenticado, añadir userId
      let ticketData = { ...req.body };
      if (req.isAuthenticated()) {
        ticketData.userId = req.user.id;
      }

      const ticket = await storage.createSupportTicket(ticketData);
      res.status(201).json(ticket);
    } catch (error) {
      next(error);
    }
  });

  app.put("/api/support/tickets/:id", requireSupportRole, async (req, res, next) => {
    try {
      const ticketId = Number(req.params.id);
      const ticket = await storage.getSupportTicket(ticketId);
      
      if (!ticket) {
        return res.status(404).json({ message: "Ticket no encontrado" });
      }
      
      const updatedTicket = await storage.updateSupportTicket(ticketId, req.body);
      res.json(updatedTicket);
    } catch (error) {
      next(error);
    }
  });

  // Métricas de soporte
  app.get("/api/monitoring/support/response-time", requireSupportRole, async (req, res, next) => {
    try {
      const period = req.query.period as string || 'last30days';
      const metrics = await calculateResponseTimeMetrics(period);
      res.json(metrics);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/monitoring/support/first-contact-resolution", requireSupportRole, async (req, res, next) => {
    try {
      const period = req.query.period as string || 'last30days';
      const metrics = await calculateFCRMetrics(period);
      res.json(metrics);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/monitoring/support/tickets-by-channel", requireSupportRole, async (req, res, next) => {
    try {
      const period = req.query.period as string || 'last30days';
      const metrics = await calculateTicketsByChannel(period);
      res.json(metrics);
    } catch (error) {
      next(error);
    }
  });

  // =========================================
  // NUEVAS RUTAS: SISTEMA DE ENCUESTAS
  // =========================================

  // Rutas para encuestas
  app.get("/api/surveys", requireAuth, async (req, res, next) => {
    try {
      if (req.query.active === 'true') {
        const surveys = await storage.getActiveSurveys();
        return res.json(surveys);
      }
      
      // Requiere rol admin o manager para ver todas las encuestas
      if (req.user.role !== "admin" && req.user.role !== "manager") {
        const surveys = await storage.getActiveSurveys();
        return res.json(surveys);
      }
      
      const surveys = await storage.getSurveys();
      res.json(surveys);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/surveys/active", async (req, res, next) => {
    try {
      if (req.isAuthenticated()) {
        // Si hay un userId, podemos filtrar encuestas que el usuario aún no ha respondido
        const userId = req.user.id;
        // Obtener encuestas activas
        const activeSurveys = await storage.getActiveSurveys();
        
        // Para cada encuesta, verificar si el usuario ya la respondió
        const availableSurveys = [];
        for (const survey of activeSurveys) {
          const responses = await storage.getSurveyResponses(survey.id);
          const userResponded = responses.some(r => r.userId === userId);
          if (!userResponded) {
            // Para cada encuesta disponible, obtener sus preguntas
            const questions = await storage.getSurveyQuestions(survey.id);
            availableSurveys.push({
              ...survey,
              questions
            });
          }
        }
        
        return res.json(availableSurveys);
      } else {
        // Para usuarios no autenticados, solo devolver encuestas activas
        const activeSurveys = await storage.getActiveSurveys();
        
        // Para cada encuesta, obtener sus preguntas
        const surveysWithQuestions = [];
        for (const survey of activeSurveys) {
          const questions = await storage.getSurveyQuestions(survey.id);
          surveysWithQuestions.push({
            ...survey,
            questions
          });
        }
        
        return res.json(surveysWithQuestions);
      }
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/surveys/:id", async (req, res, next) => {
    try {
      const survey = await storage.getSurvey(Number(req.params.id));
      if (!survey) {
        return res.status(404).json({ message: "Encuesta no encontrada" });
      }
      
      // Obtener preguntas para esta encuesta
      const questions = await storage.getSurveyQuestions(survey.id);
      
      res.json({
        ...survey,
        questions
      });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/surveys", requireAdmin, validateRequest(insertSurveySchema), async (req, res, next) => {
    try {
      const survey = await storage.createSurvey(req.body);
      res.status(201).json(survey);
    } catch (error) {
      next(error);
    }
  });

  app.put("/api/surveys/:id", requireAdmin, async (req, res, next) => {
    try {
      const surveyId = Number(req.params.id);
      const survey = await storage.getSurvey(surveyId);
      
      if (!survey) {
        return res.status(404).json({ message: "Encuesta no encontrada" });
      }
      
      const updatedSurvey = await storage.updateSurvey(surveyId, req.body);
      res.json(updatedSurvey);
    } catch (error) {
      next(error);
    }
  });

  // Rutas para preguntas de encuestas
  app.get("/api/surveys/:surveyId/questions", async (req, res, next) => {
    try {
      const questions = await storage.getSurveyQuestions(Number(req.params.surveyId));
      res.json(questions);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/surveys/:surveyId/questions", requireAdmin, validateRequest(insertSurveyQuestionSchema), async (req, res, next) => {
    try {
      const surveyId = Number(req.params.surveyId);
      const question = await storage.createSurveyQuestion({
        ...req.body,
        surveyId
      });
      res.status(201).json(question);
    } catch (error) {
      next(error);
    }
  });

  // Rutas para respuestas a encuestas
  app.post("/api/surveys/:surveyId/responses", validateRequest(insertSurveyResponseSchema), async (req, res, next) => {
    try {
      const surveyId = Number(req.params.surveyId);
      
      // Verificar que la encuesta existe
      const survey = await storage.getSurvey(surveyId);
      if (!survey) {
        return res.status(404).json({ message: "Encuesta no encontrada" });
      }
      
      // Verificar que la encuesta está activa
      if (!survey.isActive) {
        return res.status(400).json({ message: "Esta encuesta ya no está activa" });
      }
      
      // Crear la respuesta a la encuesta
      let responseData = { ...req.body, surveyId };
      
      // Si el usuario está autenticado, añadir userId
      if (req.isAuthenticated()) {
        responseData.userId = req.user.id;
      }
      
      const response = await storage.createSurveyResponse(responseData);
      
      // Procesar respuestas a preguntas individuales
      if (req.body.answers && Array.isArray(req.body.answers)) {
        for (const answerData of req.body.answers) {
          await storage.createSurveyAnswer({
            responseId: response.id,
            questionId: answerData.questionId,
            answerValueNumeric: answerData.answerValueNumeric || null,
            answerValueText: answerData.answerValueText || null
          });
        }
      }
      
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  });

  // Métricas de encuestas
  app.get("/api/monitoring/surveys/:surveyId/results", requireAdmin, async (req, res, next) => {
    try {
      const surveyId = Number(req.params.surveyId);
      const period = req.query.period as string || 'all';
      const results = await getSurveyResults(surveyId, period);
      res.json(results);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/monitoring/nps", requireAdmin, async (req, res, next) => {
    try {
      const period = req.query.period as string || 'last30days';
      const npsMetrics = await calculateNPS(period);
      res.json(npsMetrics);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/monitoring/satisfaction", requireAdmin, async (req, res, next) => {
    try {
      const period = req.query.period as string || 'last30days';
      const satisfactionMetrics = await calculateOverallSatisfaction(period);
      res.json(satisfactionMetrics);
    } catch (error) {
      next(error);
    }
  });

  // =========================================
  // NUEVAS RUTAS: ACCIONES CIT
  // =========================================

  // Rutas para Acciones CIT
  app.get("/api/cit-actions", async (req, res, next) => {
    try {
      if (req.query.citCenterId) {
        const actions = await storage.getCitActionsByCitCenter(Number(req.query.citCenterId));
        return res.json(actions);
      }
      
      const actions = await storage.getCitActions();
      res.json(actions);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/cit-actions/:id", async (req, res, next) => {
    try {
      const action = await storage.getCitAction(Number(req.params.id));
      if (!action) {
        return res.status(404).json({ message: "Acción CIT no encontrada" });
      }
      res.json(action);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/cit-actions", requireAuth, validateRequest(insertCitActionSchema), async (req, res, next) => {
    try {
      // Verificar que req.user existe y tiene el rol adecuado
      if (!req.user || (req.user.role !== "admin" && req.user.role !== "editor")) {
        return res.status(403).json({ message: "Permisos insuficientes" });
      }
      
      // Convertir explícitamente los campos a los tipos correctos
      const actionData = {
        ...req.body,
        // Convertir la fecha a objeto Date
        actionDate: new Date(req.body.actionDate),
        // Asegurar que citCenterId sea null o un número
        citCenterId: req.body.citCenterId === 0 || req.body.citCenterId === "0" ? 
                    null : 
                    req.body.citCenterId ? Number(req.body.citCenterId) : null
      };
      
      const action = await storage.createCitAction(actionData);
      res.status(201).json(action);
    } catch (error) {
      next(error);
    }
  });

  app.put("/api/cit-actions/:id", requireAuth, async (req, res, next) => {
    try {
      // Verificar que req.user existe y tiene el rol adecuado
      if (!req.user || (req.user.role !== "admin" && req.user.role !== "editor")) {
        return res.status(403).json({ message: "Permisos insuficientes" });
      }
      
      const actionId = Number(req.params.id);
      const action = await storage.getCitAction(actionId);
      
      if (!action) {
        return res.status(404).json({ message: "Acción CIT no encontrada" });
      }
      
      // Convertir explícitamente los campos a los tipos correctos
      const actionData = {
        ...req.body,
        // Convertir la fecha a objeto Date si se proporciona
        actionDate: req.body.actionDate ? new Date(req.body.actionDate) : undefined,
        // Asegurar que citCenterId sea null o un número
        citCenterId: req.body.citCenterId === 0 || req.body.citCenterId === "0" ? 
                   null : 
                   req.body.citCenterId ? Number(req.body.citCenterId) : undefined
      };
      
      const updatedAction = await storage.updateCitAction(actionId, actionData);
      res.json(updatedAction);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/cit-actions/:id", requireAuth, async (req, res, next) => {
    try {
      // Verificar que req.user existe y tiene el rol adecuado
      if (!req.user || (req.user.role !== "admin" && req.user.role !== "editor")) {
        return res.status(403).json({ message: "Permisos insuficientes" });
      }
      
      const actionId = Number(req.params.id);
      const action = await storage.getCitAction(actionId);
      
      if (!action) {
        return res.status(404).json({ message: "Acción CIT no encontrada" });
      }
      
      const success = await storage.deleteCitAction(actionId);
      
      if (!success) {
        return res.status(500).json({ message: "Error al eliminar la acción CIT" });
      }
      
      res.status(200).json({ message: "Acción CIT eliminada correctamente" });
    } catch (error) {
      next(error);
    }
  });

  // =========================================
  // NUEVAS RUTAS: GESTIÓN DE USUARIOS
  // =========================================

  // Obtener todos los usuarios (sólo admin)
  app.get("/api/users", requireAdmin, async (req, res, next) => {
    try {
      const users = await storage.getAllUsers();
      // Eliminar las contraseñas de la respuesta
      const safeUsers = users.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
      res.json(safeUsers);
    } catch (error) {
      next(error);
    }
  });

  // Obtener un usuario por ID (sólo admin)
  app.get("/api/users/:id", requireAdmin, async (req, res, next) => {
    try {
      const user = await storage.getUser(Number(req.params.id));
      if (!user) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }
      // Eliminar la contraseña de la respuesta
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      next(error);
    }
  });

  // Obtener usuarios por centro CIT (sólo admin)
  app.get("/api/cit-centers/:id/users", requireAdmin, async (req, res, next) => {
    try {
      const users = await storage.getUsersByCITCenter(Number(req.params.id));
      // Eliminar las contraseñas de la respuesta
      const safeUsers = users.map(user => {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
      res.json(safeUsers);
    } catch (error) {
      next(error);
    }
  });

  // Crear un nuevo usuario (sólo admin)
  app.post("/api/users", requireAdmin, validateRequest(insertUserSchema), async (req, res, next) => {
    try {
      // Verificar si el nombre de usuario ya existe
      const existingUser = await storage.getUserByUsername(req.body.username);
      if (existingUser) {
        return res.status(400).json({ message: "El nombre de usuario ya existe" });
      }

      // Hashear la contraseña (usando la función de auth.ts)
      const hashedPassword = await hashPassword(req.body.password);

      // Crear el usuario con contraseña hasheada
      const user = await storage.createUser({
        ...req.body,
        password: hashedPassword
      });

      // Eliminar la contraseña de la respuesta
      const { password, ...userWithoutPassword } = user;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      next(error);
    }
  });

  // Actualizar un usuario existente (sólo admin)
  app.patch("/api/users/:id", requireAdmin, async (req, res, next) => {
    try {
      const userId = Number(req.params.id);
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }

      // Si se actualiza la contraseña, hashearla
      let userData = { ...req.body };
      if (userData.password) {
        userData.password = await hashPassword(userData.password);
      }
      
      // Actualizar el usuario
      const updatedUser = await storage.updateUser(userId, userData);
      if (!updatedUser) {
        return res.status(500).json({ message: "Error al actualizar el usuario" });
      }
      
      // Eliminar la contraseña de la respuesta
      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      next(error);
    }
  });

  // Eliminar un usuario (sólo admin)
  app.delete("/api/users/:id", requireAdmin, async (req, res, next) => {
    try {
      const userId = Number(req.params.id);
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }

      // Eliminar el usuario
      const deleted = await storage.deleteUser(userId);
      
      if (deleted) {
        res.status(200).json({ success: true, message: "Usuario eliminado correctamente" });
      } else {
        res.status(500).json({ success: false, message: "No se pudo eliminar el usuario" });
      }
    } catch (error) {
      next(error);
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
