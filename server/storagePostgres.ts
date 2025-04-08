import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { IStorage } from "./storage";
import * as schema from "@shared/schema";
import { users, citCenters, citCenterTeamMembers, citCenterAlliances, citCenterWorkLines,
         documents, stakeholders, projects, events, eventRegistrations,
         municipalities, supportTickets, surveys, surveyQuestions, surveyResponses,
         surveyAnswers, citActions } from "@shared/schema";
import { eq, sql, and, isNull } from "drizzle-orm";
import session from "express-session";
import ConnectPgSimple from "connect-pg-simple";
import { generateTicketId } from "./supportLogic";

// Configuración de la conexión a la base de datos
const connectionString = process.env.DATABASE_URL || "";
const client = postgres(connectionString);
const db = drizzle(client, { schema });

// Configurar la sesión con PostgreSQL
const PgSession = ConnectPgSimple(session);
const pgSessionStore = new PgSession({
  conObject: {
    connectionString,
  },
  tableName: "session",
  createTableIfMissing: true,
});

export class PostgresStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = pgSessionStore;
  }

  // Usuarios
  async getUser(id: number): Promise<schema.User | undefined> {
    const results = await db.select().from(users).where(eq(users.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async getUserByUsername(username: string): Promise<schema.User | undefined> {
    const results = await db.select().from(users).where(eq(users.username, username));
    return results.length > 0 ? results[0] : undefined;
  }

  async getUserByEmail(email: string): Promise<schema.User | undefined> {
    const results = await db.select().from(users).where(eq(users.email, email));
    return results.length > 0 ? results[0] : undefined;
  }

  async createUser(user: schema.InsertUser): Promise<schema.User> {
    const results = await db.insert(users).values(user).returning();
    return results[0];
  }

  async getAllUsers(): Promise<schema.User[]> {
    return await db.select().from(users);
  }

  async getUsersByCITCenter(citCenterId: number): Promise<schema.User[]> {
    return await db.select().from(users).where(eq(users.citCenterId, citCenterId));
  }

  async updateUser(id: number, userData: Partial<schema.InsertUser>): Promise<schema.User | undefined> {
    const results = await db.update(users)
      .set(userData)
      .where(eq(users.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  async deleteUser(id: number): Promise<boolean> {
    const results = await db.delete(users).where(eq(users.id, id)).returning();
    return results.length > 0;
  }

  // Centros CIT
  async getCITCenters(): Promise<schema.CITCenter[]> {
    return await db.select().from(citCenters);
  }

  async getCITCenter(id: number): Promise<schema.CITCenter | undefined> {
    const results = await db.select().from(citCenters).where(eq(citCenters.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createCITCenter(center: schema.InsertCITCenter): Promise<schema.CITCenter> {
    const results = await db.insert(citCenters).values(center).returning();
    return results[0];
  }

  async updateCITCenter(id: number, center: Partial<schema.InsertCITCenter>): Promise<schema.CITCenter | undefined> {
    const results = await db.update(citCenters)
      .set(center)
      .where(eq(citCenters.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  // Equipo de Centros CIT
  async getCITCenterTeamMembers(citCenterId: number): Promise<schema.CITCenterTeamMember[]> {
    return await db.select().from(citCenterTeamMembers).where(eq(citCenterTeamMembers.citCenterId, citCenterId));
  }

  async getCITCenterTeamMember(id: number): Promise<schema.CITCenterTeamMember | undefined> {
    const results = await db.select().from(citCenterTeamMembers).where(eq(citCenterTeamMembers.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createCITCenterTeamMember(member: schema.InsertCITCenterTeamMember): Promise<schema.CITCenterTeamMember> {
    const results = await db.insert(citCenterTeamMembers).values(member).returning();
    return results[0];
  }

  async updateCITCenterTeamMember(id: number, member: Partial<schema.InsertCITCenterTeamMember>): Promise<schema.CITCenterTeamMember | undefined> {
    const results = await db.update(citCenterTeamMembers)
      .set(member)
      .where(eq(citCenterTeamMembers.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  // Alianzas de Centros CIT
  async getCITCenterAlliances(citCenterId: number): Promise<schema.CITCenterAlliance[]> {
    return await db.select().from(citCenterAlliances).where(eq(citCenterAlliances.citCenterId, citCenterId));
  }

  async getCITCenterAlliance(id: number): Promise<schema.CITCenterAlliance | undefined> {
    const results = await db.select().from(citCenterAlliances).where(eq(citCenterAlliances.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createCITCenterAlliance(alliance: schema.InsertCITCenterAlliance): Promise<schema.CITCenterAlliance> {
    const results = await db.insert(citCenterAlliances).values(alliance).returning();
    return results[0];
  }

  async updateCITCenterAlliance(id: number, alliance: Partial<schema.InsertCITCenterAlliance>): Promise<schema.CITCenterAlliance | undefined> {
    const results = await db.update(citCenterAlliances)
      .set(alliance)
      .where(eq(citCenterAlliances.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  // Líneas de trabajo de Centros CIT
  async getCITCenterWorkLines(citCenterId: number): Promise<schema.CITCenterWorkLine[]> {
    return await db.select().from(citCenterWorkLines).where(eq(citCenterWorkLines.citCenterId, citCenterId));
  }

  async getCITCenterWorkLine(id: number): Promise<schema.CITCenterWorkLine | undefined> {
    const results = await db.select().from(citCenterWorkLines).where(eq(citCenterWorkLines.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createCITCenterWorkLine(workLine: schema.InsertCITCenterWorkLine): Promise<schema.CITCenterWorkLine> {
    const results = await db.insert(citCenterWorkLines).values(workLine).returning();
    return results[0];
  }

  async updateCITCenterWorkLine(id: number, workLine: Partial<schema.InsertCITCenterWorkLine>): Promise<schema.CITCenterWorkLine | undefined> {
    const results = await db.update(citCenterWorkLines)
      .set(workLine)
      .where(eq(citCenterWorkLines.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  // Documentos
  async getDocuments(): Promise<schema.Document[]> {
    return await db.select().from(documents);
  }

  async getDocumentsByType(type: string): Promise<schema.Document[]> {
    return await db.select().from(documents).where(eq(documents.type, type));
  }

  async getDocument(id: number): Promise<schema.Document | undefined> {
    const results = await db.select().from(documents).where(eq(documents.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createDocument(document: schema.InsertDocument): Promise<schema.Document> {
    const results = await db.insert(documents).values(document).returning();
    return results[0];
  }

  // Stakeholders
  async getStakeholders(): Promise<schema.Stakeholder[]> {
    return await db.select().from(stakeholders);
  }

  async getStakeholder(id: number): Promise<schema.Stakeholder | undefined> {
    const results = await db.select().from(stakeholders).where(eq(stakeholders.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createStakeholder(stakeholder: schema.InsertStakeholder): Promise<schema.Stakeholder> {
    const results = await db.insert(stakeholders).values(stakeholder).returning();
    return results[0];
  }

  // Proyectos
  async getProjects(): Promise<schema.Project[]> {
    return await db.select().from(projects);
  }

  async getProjectsWithStatus(status: string): Promise<schema.Project[]> {
    return await db.select().from(projects).where(eq(projects.status, status));
  }

  async getExemplaryProjects(): Promise<schema.Project[]> {
    return await db.select().from(projects).where(eq(projects.isExemplary, true));
  }

  async getProject(id: number): Promise<schema.Project | undefined> {
    const results = await db.select().from(projects).where(eq(projects.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createProject(project: schema.InsertProject): Promise<schema.Project> {
    const results = await db.insert(projects).values(project).returning();
    return results[0];
  }

  async updateProject(id: number, project: Partial<schema.InsertProject>): Promise<schema.Project | undefined> {
    const results = await db.update(projects)
      .set(project)
      .where(eq(projects.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  // Eventos
  async getEvents(): Promise<schema.Event[]> {
    return await db.select().from(events);
  }

  async getEvent(id: number): Promise<schema.Event | undefined> {
    const results = await db.select().from(events).where(eq(events.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async getUpcomingEvents(): Promise<schema.Event[]> {
    const now = new Date();
    // Convertimos la fecha a formato ISO para que pueda ser procesada correctamente
    const isoDate = now.toISOString();
    // En SQL, hacemos una comparación directa con la fecha
    return await db.select().from(events).where(
      sql`${events.eventDate} > ${isoDate}`
    );
  }

  async getEventsByCITCenter(citCenterId: number): Promise<schema.Event[]> {
    return await db.select().from(events).where(eq(events.citCenterId, citCenterId));
  }

  async getNodeEvents(): Promise<schema.Event[]> {
    // Eventos que no están asociados a un CIT específico (citCenterId es null)
    return await db.select().from(events).where(isNull(events.citCenterId));
  }

  async createEvent(event: schema.InsertEvent): Promise<schema.Event> {
    const results = await db.insert(events).values(event).returning();
    return results[0];
  }

  async updateEvent(id: number, event: Partial<schema.InsertEvent>): Promise<schema.Event | undefined> {
    const results = await db.update(events)
      .set(event)
      .where(eq(events.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  async deleteEvent(id: number): Promise<boolean> {
    const results = await db.delete(events).where(eq(events.id, id)).returning();
    return results.length > 0;
  }

  // Inscripciones a eventos
  async getEventRegistrations(eventId: number): Promise<schema.EventRegistration[]> {
    return await db.select().from(eventRegistrations).where(eq(eventRegistrations.eventId, eventId));
  }

  async getEventRegistration(id: number): Promise<schema.EventRegistration | undefined> {
    const results = await db.select().from(eventRegistrations).where(eq(eventRegistrations.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createEventRegistration(registration: schema.InsertEventRegistration): Promise<schema.EventRegistration> {
    const results = await db.insert(eventRegistrations).values(registration).returning();
    return results[0];
  }

  // Municipios
  async getMunicipalities(): Promise<schema.Municipality[]> {
    return await db.select().from(municipalities);
  }

  async getStrategicMunicipalities(): Promise<schema.Municipality[]> {
    return await db.select().from(municipalities).where(eq(municipalities.isStrategic, true));
  }

  async getMunicipality(id: number): Promise<schema.Municipality | undefined> {
    const results = await db.select().from(municipalities).where(eq(municipalities.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createMunicipality(municipality: schema.InsertMunicipality): Promise<schema.Municipality> {
    const results = await db.insert(municipalities).values(municipality).returning();
    return results[0];
  }

  // Tickets de Soporte
  async getSupportTickets(): Promise<schema.SupportTicket[]> {
    return await db.select().from(supportTickets);
  }

  async getSupportTicket(id: number): Promise<schema.SupportTicket | undefined> {
    const results = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async getSupportTicketByTicketId(ticketId: string): Promise<schema.SupportTicket | undefined> {
    const results = await db.select().from(supportTickets).where(eq(supportTickets.ticketId, ticketId));
    return results.length > 0 ? results[0] : undefined;
  }

  async getSupportTicketsByStatus(status: string): Promise<schema.SupportTicket[]> {
    return await db.select().from(supportTickets).where(eq(supportTickets.status, status));
  }

  async getSupportTicketsByAssignedTo(userId: number): Promise<schema.SupportTicket[]> {
    return await db.select().from(supportTickets).where(eq(supportTickets.assignedTo, userId));
  }

  async getSupportTicketsByChannel(channel: string): Promise<schema.SupportTicket[]> {
    return await db.select().from(supportTickets).where(eq(supportTickets.channel, channel));
  }

  async createSupportTicket(ticket: schema.InsertSupportTicket): Promise<schema.SupportTicket> {
    // Generar un ID único para el ticket
    const ticketId = generateTicketId();
    const ticketWithId = { ...ticket, ticketId };
    
    const results = await db.insert(supportTickets).values(ticketWithId).returning();
    return results[0];
  }

  async updateSupportTicket(id: number, ticket: Partial<schema.SupportTicket>): Promise<schema.SupportTicket | undefined> {
    const results = await db.update(supportTickets)
      .set(ticket)
      .where(eq(supportTickets.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  // Encuestas
  async getSurveys(): Promise<schema.Survey[]> {
    return await db.select().from(surveys);
  }

  async getActiveSurveys(): Promise<schema.Survey[]> {
    return await db.select().from(surveys).where(eq(surveys.isActive, true));
  }

  async getSurvey(id: number): Promise<schema.Survey | undefined> {
    const results = await db.select().from(surveys).where(eq(surveys.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createSurvey(survey: schema.InsertSurvey): Promise<schema.Survey> {
    const results = await db.insert(surveys).values(survey).returning();
    return results[0];
  }

  async updateSurvey(id: number, survey: Partial<schema.InsertSurvey>): Promise<schema.Survey | undefined> {
    const results = await db.update(surveys)
      .set(survey)
      .where(eq(surveys.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  // Preguntas de Encuestas
  async getSurveyQuestions(surveyId: number): Promise<schema.SurveyQuestion[]> {
    return await db.select().from(surveyQuestions).where(eq(surveyQuestions.surveyId, surveyId));
  }

  async getSurveyQuestion(id: number): Promise<schema.SurveyQuestion | undefined> {
    const results = await db.select().from(surveyQuestions).where(eq(surveyQuestions.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createSurveyQuestion(question: schema.InsertSurveyQuestion): Promise<schema.SurveyQuestion> {
    const results = await db.insert(surveyQuestions).values(question).returning();
    return results[0];
  }

  async updateSurveyQuestion(id: number, question: Partial<schema.InsertSurveyQuestion>): Promise<schema.SurveyQuestion | undefined> {
    const results = await db.update(surveyQuestions)
      .set(question)
      .where(eq(surveyQuestions.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  // Respuestas de Encuestas
  async getSurveyResponses(surveyId: number): Promise<schema.SurveyResponse[]> {
    return await db.select().from(surveyResponses).where(eq(surveyResponses.surveyId, surveyId));
  }

  async getSurveyResponse(id: number): Promise<schema.SurveyResponse | undefined> {
    const results = await db.select().from(surveyResponses).where(eq(surveyResponses.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createSurveyResponse(response: schema.InsertSurveyResponse): Promise<schema.SurveyResponse> {
    const results = await db.insert(surveyResponses).values(response).returning();
    return results[0];
  }

  // Respuestas a Preguntas de Encuestas
  async getSurveyAnswers(responseId: number): Promise<schema.SurveyAnswer[]> {
    return await db.select().from(surveyAnswers).where(eq(surveyAnswers.responseId, responseId));
  }

  async getSurveyAnswer(id: number): Promise<schema.SurveyAnswer | undefined> {
    const results = await db.select().from(surveyAnswers).where(eq(surveyAnswers.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createSurveyAnswer(answer: schema.InsertSurveyAnswer): Promise<schema.SurveyAnswer> {
    const results = await db.insert(surveyAnswers).values(answer).returning();
    return results[0];
  }

  // Acciones CIT
  async getCitActions(): Promise<schema.CitAction[]> {
    return await db.select().from(citActions);
  }

  async getCitActionsByCitCenter(citCenterId: number): Promise<schema.CitAction[]> {
    return await db.select().from(citActions).where(eq(citActions.citCenterId, citCenterId));
  }

  async getCitAction(id: number): Promise<schema.CitAction | undefined> {
    const results = await db.select().from(citActions).where(eq(citActions.id, id));
    return results.length > 0 ? results[0] : undefined;
  }

  async createCitAction(action: schema.InsertCitAction): Promise<schema.CitAction> {
    const results = await db.insert(citActions).values(action).returning();
    return results[0];
  }

  async updateCitAction(id: number, action: Partial<schema.InsertCitAction>): Promise<schema.CitAction | undefined> {
    const results = await db.update(citActions)
      .set(action)
      .where(eq(citActions.id, id))
      .returning();
    return results.length > 0 ? results[0] : undefined;
  }

  async deleteCitAction(id: number): Promise<boolean> {
    const results = await db.delete(citActions).where(eq(citActions.id, id)).returning();
    return results.length > 0;
  }
}

// Crear la instancia de almacenamiento PostgreSQL
export const postgresStorage = new PostgresStorage();