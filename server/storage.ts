import { 
  users, type User, type InsertUser, 
  citCenters, type CITCenter, type InsertCITCenter,
  citCenterTeamMembers, type CITCenterTeamMember, type InsertCITCenterTeamMember,
  citCenterAlliances, type CITCenterAlliance, type InsertCITCenterAlliance,
  citCenterWorkLines, type CITCenterWorkLine, type InsertCITCenterWorkLine,
  documents, type Document, type InsertDocument,
  stakeholders, type Stakeholder, type InsertStakeholder,
  projects, type Project, type InsertProject,
  events, type Event, type InsertEvent,
  eventRegistrations, type EventRegistration, type InsertEventRegistration,
  municipalities, type Municipality, type InsertMunicipality,
  // Nuevos modelos
  supportTickets, type SupportTicket, type InsertSupportTicket,
  surveys, type Survey, type InsertSurvey,
  surveyQuestions, type SurveyQuestion, type InsertSurveyQuestion,
  surveyResponses, type SurveyResponse, type InsertSurveyResponse,
  surveyAnswers, type SurveyAnswer, type InsertSurveyAnswer,
  citActions, type CitAction, type InsertCitAction
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";
import { createCITCenters } from "./citCenters";
import { applyStorageImplementations } from "./storageImplementation";
import { PostgresStorage, postgresStorage } from "./storagePostgres";

// Creamos el tipo MemoryStore
const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // Usuarios
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  getUsersByCITCenter(citCenterId: number): Promise<User[]>;
  updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;
  
  // Centros CIT
  getCITCenters(): Promise<CITCenter[]>;
  getCITCenter(id: number): Promise<CITCenter | undefined>;
  createCITCenter(center: InsertCITCenter): Promise<CITCenter>;
  updateCITCenter(id: number, center: Partial<InsertCITCenter>): Promise<CITCenter | undefined>;
  
  // Equipo de Centros CIT
  getCITCenterTeamMembers(citCenterId: number): Promise<CITCenterTeamMember[]>;
  getCITCenterTeamMember(id: number): Promise<CITCenterTeamMember | undefined>;
  createCITCenterTeamMember(member: InsertCITCenterTeamMember): Promise<CITCenterTeamMember>;
  updateCITCenterTeamMember(id: number, member: Partial<InsertCITCenterTeamMember>): Promise<CITCenterTeamMember | undefined>;
  
  // Alianzas de Centros CIT
  getCITCenterAlliances(citCenterId: number): Promise<CITCenterAlliance[]>;
  getCITCenterAlliance(id: number): Promise<CITCenterAlliance | undefined>;
  createCITCenterAlliance(alliance: InsertCITCenterAlliance): Promise<CITCenterAlliance>;
  updateCITCenterAlliance(id: number, alliance: Partial<InsertCITCenterAlliance>): Promise<CITCenterAlliance | undefined>;
  
  // Líneas de trabajo de Centros CIT
  getCITCenterWorkLines(citCenterId: number): Promise<CITCenterWorkLine[]>;
  getCITCenterWorkLine(id: number): Promise<CITCenterWorkLine | undefined>;
  createCITCenterWorkLine(workLine: InsertCITCenterWorkLine): Promise<CITCenterWorkLine>;
  updateCITCenterWorkLine(id: number, workLine: Partial<InsertCITCenterWorkLine>): Promise<CITCenterWorkLine | undefined>;
  
  // Documentos
  getDocuments(): Promise<Document[]>;
  getDocumentsByType(type: string): Promise<Document[]>;
  getDocument(id: number): Promise<Document | undefined>;
  createDocument(document: InsertDocument): Promise<Document>;
  
  // Stakeholders
  getStakeholders(): Promise<Stakeholder[]>;
  getStakeholder(id: number): Promise<Stakeholder | undefined>;
  createStakeholder(stakeholder: InsertStakeholder): Promise<Stakeholder>;
  
  // Proyectos
  getProjects(): Promise<Project[]>;
  getProjectsWithStatus(status: string): Promise<Project[]>;
  getExemplaryProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, project: Partial<InsertProject>): Promise<Project | undefined>;
  
  // Eventos
  getEvents(): Promise<Event[]>;
  getEvent(id: number): Promise<Event | undefined>;
  getUpcomingEvents(): Promise<Event[]>;
  getEventsByCITCenter(citCenterId: number): Promise<Event[]>;
  getNodeEvents(): Promise<Event[]>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: number, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: number): Promise<boolean>;
  
  // Inscripciones a eventos
  getEventRegistrations(eventId: number): Promise<EventRegistration[]>;
  getEventRegistration(id: number): Promise<EventRegistration | undefined>;
  createEventRegistration(registration: InsertEventRegistration): Promise<EventRegistration>;
  
  // Municipios
  getMunicipalities(): Promise<Municipality[]>;
  getStrategicMunicipalities(): Promise<Municipality[]>;
  getMunicipality(id: number): Promise<Municipality | undefined>;
  createMunicipality(municipality: InsertMunicipality): Promise<Municipality>;
  
  // Tickets de Soporte
  getSupportTickets(): Promise<SupportTicket[]>;
  getSupportTicket(id: number): Promise<SupportTicket | undefined>;
  getSupportTicketByTicketId(ticketId: string): Promise<SupportTicket | undefined>;
  getSupportTicketsByStatus(status: string): Promise<SupportTicket[]>;
  getSupportTicketsByAssignedTo(userId: number): Promise<SupportTicket[]>;
  getSupportTicketsByChannel(channel: string): Promise<SupportTicket[]>;
  createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket>;
  updateSupportTicket(id: number, ticket: Partial<SupportTicket>): Promise<SupportTicket | undefined>;
  
  // Encuestas
  getSurveys(): Promise<Survey[]>;
  getActiveSurveys(): Promise<Survey[]>;
  getSurvey(id: number): Promise<Survey | undefined>;
  createSurvey(survey: InsertSurvey): Promise<Survey>;
  updateSurvey(id: number, survey: Partial<InsertSurvey>): Promise<Survey | undefined>;
  
  // Preguntas de Encuestas
  getSurveyQuestions(surveyId: number): Promise<SurveyQuestion[]>;
  getSurveyQuestion(id: number): Promise<SurveyQuestion | undefined>;
  createSurveyQuestion(question: InsertSurveyQuestion): Promise<SurveyQuestion>;
  updateSurveyQuestion(id: number, question: Partial<InsertSurveyQuestion>): Promise<SurveyQuestion | undefined>;
  
  // Respuestas de Encuestas
  getSurveyResponses(surveyId: number): Promise<SurveyResponse[]>;
  getSurveyResponse(id: number): Promise<SurveyResponse | undefined>;
  createSurveyResponse(response: InsertSurveyResponse): Promise<SurveyResponse>;
  
  // Respuestas a Preguntas de Encuestas
  getSurveyAnswers(responseId: number): Promise<SurveyAnswer[]>;
  getSurveyAnswer(id: number): Promise<SurveyAnswer | undefined>;
  createSurveyAnswer(answer: InsertSurveyAnswer): Promise<SurveyAnswer>;
  
  // Acciones CIT
  getCitActions(): Promise<CitAction[]>;
  getCitActionsByCitCenter(citCenterId: number): Promise<CitAction[]>;
  getCitAction(id: number): Promise<CitAction | undefined>;
  createCitAction(action: InsertCitAction): Promise<CitAction>;
  updateCitAction(id: number, action: Partial<InsertCitAction>): Promise<CitAction | undefined>;
  deleteCitAction(id: number): Promise<boolean>;
  
  sessionStore: session.Store;
}

export class MemStorage implements IStorage {
  // Hacemos las propiedades accesibles para que el módulo storageImplementation pueda usarlas
  usersMap: Map<number, User>;
  citCentersMap: Map<number, CITCenter>;
  citCenterTeamMembersMap: Map<number, CITCenterTeamMember>;
  citCenterAlliancesMap: Map<number, CITCenterAlliance>;
  citCenterWorkLinesMap: Map<number, CITCenterWorkLine>;
  documentsMap: Map<number, Document>;
  stakeholdersMap: Map<number, Stakeholder>;
  projectsMap: Map<number, Project>;
  eventsMap: Map<number, Event>;
  eventRegistrationsMap: Map<number, EventRegistration>;
  municipalitiesMap: Map<number, Municipality>;
  // Nuevos mapas para las entidades adicionales
  supportTicketsMap: Map<number, SupportTicket>;
  surveysMap: Map<number, Survey>;
  surveyQuestionsMap: Map<number, SurveyQuestion>;
  surveyResponsesMap: Map<number, SurveyResponse>;
  surveyAnswersMap: Map<number, SurveyAnswer>;
  citActionsMap: Map<number, CitAction>;
  
  sessionStore: session.Store;
  
  currentId: {
    users: number;
    citCenters: number;
    citCenterTeamMembers: number;
    citCenterAlliances: number;
    citCenterWorkLines: number;
    documents: number;
    stakeholders: number;
    projects: number;
    events: number;
    eventRegistrations: number;
    municipalities: number;
    // Nuevos IDs
    supportTickets: number;
    surveys: number;
    surveyQuestions: number;
    surveyResponses: number;
    surveyAnswers: number;
    citActions: number;
  };

  constructor() {
    this.usersMap = new Map();
    this.citCentersMap = new Map();
    this.citCenterTeamMembersMap = new Map();
    this.citCenterAlliancesMap = new Map();
    this.citCenterWorkLinesMap = new Map();
    this.documentsMap = new Map();
    this.stakeholdersMap = new Map();
    this.projectsMap = new Map();
    this.eventsMap = new Map();
    this.eventRegistrationsMap = new Map();
    this.municipalitiesMap = new Map();
    
    // Inicializar los nuevos mapas
    this.supportTicketsMap = new Map();
    this.surveysMap = new Map();
    this.surveyQuestionsMap = new Map();
    this.surveyResponsesMap = new Map();
    this.surveyAnswersMap = new Map();
    this.citActionsMap = new Map();
    
    this.currentId = {
      users: 1,
      citCenters: 1,
      citCenterTeamMembers: 1,
      citCenterAlliances: 1,
      citCenterWorkLines: 1,
      documents: 1,
      stakeholders: 1,
      projects: 1,
      events: 1,
      eventRegistrations: 1,
      municipalities: 1,
      // Inicializar los nuevos IDs
      supportTickets: 1,
      surveys: 1,
      surveyQuestions: 1,
      surveyResponses: 1,
      surveyAnswers: 1,
      citActions: 1,
    };
    
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // limpia sesiones expiradas cada 24h
    });
    
    // Inicializar datos de ejemplo para desarrollo
    this.initDemoData();
  }

  // Implementación de usuarios
  async getUser(id: number): Promise<User | undefined> {
    return this.usersMap.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.usersMap.values()).find(
      (user) => user.username === username,
    );
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.usersMap.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId.users++;
    const now = new Date();
    const user: User = { 
      id,
      username: insertUser.username,
      password: insertUser.password,
      fullName: insertUser.fullName,
      email: insertUser.email,
      createdAt: now,
      citCenterId: insertUser.citCenterId || null, // Centro CIT asociado (opcional)
      role: insertUser.role || 'user', // Valor por defecto
      phone: null,
      isActive: true
    };
    this.usersMap.set(id, user);
    return user;
  }
  
  async getAllUsers(): Promise<User[]> {
    return Array.from(this.usersMap.values());
  }
  
  async getUsersByCITCenter(citCenterId: number): Promise<User[]> {
    return Array.from(this.usersMap.values())
      .filter(user => user.citCenterId === citCenterId);
  }
  
  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const existingUser = this.usersMap.get(id);
    if (!existingUser) return undefined;
    
    // Crear un nuevo objeto de usuario con los campos actualizados
    const updatedUser: User = {
      ...existingUser,
      // Actualizar solo los campos proporcionados
      username: userData.username !== undefined ? userData.username : existingUser.username,
      password: userData.password !== undefined ? userData.password : existingUser.password,
      fullName: userData.fullName !== undefined ? userData.fullName : existingUser.fullName,
      email: userData.email !== undefined ? userData.email : existingUser.email,
      role: userData.role !== undefined ? userData.role : existingUser.role,
      citCenterId: userData.citCenterId !== undefined ? userData.citCenterId : existingUser.citCenterId
    };
    
    this.usersMap.set(id, updatedUser);
    return updatedUser;
  }
  
  async deleteUser(id: number): Promise<boolean> {
    // Verificar si el usuario existe
    if (!this.usersMap.has(id)) {
      return false;
    }
    
    // Eliminar el usuario
    return this.usersMap.delete(id);
  }
  
  // Implementación de centros CIT
  async getCITCenters(): Promise<CITCenter[]> {
    return Array.from(this.citCentersMap.values());
  }
  
  async getCITCenter(id: number): Promise<CITCenter | undefined> {
    return this.citCentersMap.get(id);
  }
  
  async createCITCenter(center: InsertCITCenter): Promise<CITCenter> {
    const id = this.currentId.citCenters++;
    const now = new Date();
    
    // Creamos un objeto que cumpla con el tipo CITCenter
    const citCenter: CITCenter = {
      id,
      name: center.name,
      createdAt: now,
      location: center.location,
      contactEmail: center.contactEmail,
      // Campos opcionales con valores por defecto
      status: center.status || null,
      mission: center.mission || null,
      vision: center.vision || null,
      objectives: center.objectives || null,
      contactPhone: center.contactPhone || null,
      latitude: center.latitude || null,
      longitude: center.longitude || null,
      demographicData: center.demographicData || null,
      economicData: center.economicData || null,
      infrastructureData: center.infrastructureData || null,
      associativeData: center.associativeData || null,
      teamSize: center.teamSize || null,
      workLines: center.workLines || null,
      allianceCount: center.allianceCount || null
    };
    this.citCentersMap.set(id, citCenter);
    return citCenter;
  }
  
  async updateCITCenter(id: number, center: Partial<InsertCITCenter>): Promise<CITCenter | undefined> {
    const existingCenter = this.citCentersMap.get(id);
    if (!existingCenter) return undefined;
    
    // Actualizamos solo los campos proporcionados, conservando los tipos correctos
    const updatedCenter: CITCenter = {
      ...existingCenter,
      // Actualizamos solo si se proporcionan datos
      name: center.name !== undefined ? center.name : existingCenter.name,
      location: center.location !== undefined ? center.location : existingCenter.location,
      contactEmail: center.contactEmail !== undefined ? center.contactEmail : existingCenter.contactEmail,
      status: center.status !== undefined ? center.status : existingCenter.status,
      mission: center.mission !== undefined ? center.mission : existingCenter.mission,
      vision: center.vision !== undefined ? center.vision : existingCenter.vision,
      objectives: center.objectives !== undefined ? center.objectives : existingCenter.objectives,
      contactPhone: center.contactPhone !== undefined ? center.contactPhone : existingCenter.contactPhone,
      latitude: center.latitude !== undefined ? center.latitude : existingCenter.latitude,
      longitude: center.longitude !== undefined ? center.longitude : existingCenter.longitude,
      demographicData: center.demographicData !== undefined ? center.demographicData : existingCenter.demographicData,
      economicData: center.economicData !== undefined ? center.economicData : existingCenter.economicData,
      infrastructureData: center.infrastructureData !== undefined ? center.infrastructureData : existingCenter.infrastructureData,
      associativeData: center.associativeData !== undefined ? center.associativeData : existingCenter.associativeData,
      teamSize: center.teamSize !== undefined ? center.teamSize : existingCenter.teamSize,
      workLines: center.workLines !== undefined ? center.workLines : existingCenter.workLines,
      allianceCount: center.allianceCount !== undefined ? center.allianceCount : existingCenter.allianceCount
    };
    
    this.citCentersMap.set(id, updatedCenter);
    return updatedCenter;
  }
  
  // Implementación de equipos de centros CIT
  async getCITCenterTeamMembers(citCenterId: number): Promise<CITCenterTeamMember[]> {
    return Array.from(this.citCenterTeamMembersMap.values())
      .filter(member => member.citCenterId === citCenterId);
  }
  
  async getCITCenterTeamMember(id: number): Promise<CITCenterTeamMember | undefined> {
    return this.citCenterTeamMembersMap.get(id);
  }
  
  async createCITCenterTeamMember(member: InsertCITCenterTeamMember): Promise<CITCenterTeamMember> {
    const id = this.currentId.citCenterTeamMembers++;
    const now = new Date();
    const newMember: CITCenterTeamMember = {
      ...member,
      id,
      createdAt: now,
      description: member.description || null,
      contactEmail: member.contactEmail || null,
      imagePath: member.imagePath || null
    };
    this.citCenterTeamMembersMap.set(id, newMember);
    return newMember;
  }
  
  async updateCITCenterTeamMember(id: number, member: Partial<InsertCITCenterTeamMember>): Promise<CITCenterTeamMember | undefined> {
    const existingMember = this.citCenterTeamMembersMap.get(id);
    if (!existingMember) return undefined;
    
    const updatedMember = { ...existingMember, ...member };
    this.citCenterTeamMembersMap.set(id, updatedMember);
    return updatedMember;
  }
  
  // Implementación de alianzas de centros CIT
  async getCITCenterAlliances(citCenterId: number): Promise<CITCenterAlliance[]> {
    return Array.from(this.citCenterAlliancesMap.values())
      .filter(alliance => alliance.citCenterId === citCenterId);
  }
  
  async getCITCenterAlliance(id: number): Promise<CITCenterAlliance | undefined> {
    return this.citCenterAlliancesMap.get(id);
  }
  
  async createCITCenterAlliance(alliance: InsertCITCenterAlliance): Promise<CITCenterAlliance> {
    const id = this.currentId.citCenterAlliances++;
    const now = new Date();
    const newAlliance: CITCenterAlliance = {
      ...alliance,
      id,
      createdAt: now,
      status: alliance.status || "active", // Default status
      description: alliance.description || null,
      startDate: alliance.startDate || null,
      endDate: alliance.endDate || null,
      contactPerson: alliance.contactPerson || null,
      contactEmail: alliance.contactEmail || null,
      logoPath: alliance.logoPath || null
    };
    this.citCenterAlliancesMap.set(id, newAlliance);
    return newAlliance;
  }
  
  async updateCITCenterAlliance(id: number, alliance: Partial<InsertCITCenterAlliance>): Promise<CITCenterAlliance | undefined> {
    const existingAlliance = this.citCenterAlliancesMap.get(id);
    if (!existingAlliance) return undefined;
    
    const updatedAlliance = { ...existingAlliance, ...alliance };
    this.citCenterAlliancesMap.set(id, updatedAlliance);
    return updatedAlliance;
  }
  
  // Implementación de líneas de trabajo de centros CIT
  async getCITCenterWorkLines(citCenterId: number): Promise<CITCenterWorkLine[]> {
    return Array.from(this.citCenterWorkLinesMap.values())
      .filter(workLine => workLine.citCenterId === citCenterId);
  }
  
  async getCITCenterWorkLine(id: number): Promise<CITCenterWorkLine | undefined> {
    return this.citCenterWorkLinesMap.get(id);
  }
  
  async createCITCenterWorkLine(workLine: InsertCITCenterWorkLine): Promise<CITCenterWorkLine> {
    const id = this.currentId.citCenterWorkLines++;
    const now = new Date();
    const newWorkLine: CITCenterWorkLine = {
      ...workLine,
      id,
      createdAt: now,
      status: workLine.status || "active", // Default status
      objectives: workLine.objectives || null,
      responsibleId: workLine.responsibleId || null,
      startDate: workLine.startDate || null,
      endDate: workLine.endDate || null
    };
    this.citCenterWorkLinesMap.set(id, newWorkLine);
    return newWorkLine;
  }
  
  async updateCITCenterWorkLine(id: number, workLine: Partial<InsertCITCenterWorkLine>): Promise<CITCenterWorkLine | undefined> {
    const existingWorkLine = this.citCenterWorkLinesMap.get(id);
    if (!existingWorkLine) return undefined;
    
    const updatedWorkLine = { ...existingWorkLine, ...workLine };
    this.citCenterWorkLinesMap.set(id, updatedWorkLine);
    return updatedWorkLine;
  }
  
  // Implementación de documentos
  async getDocuments(): Promise<Document[]> {
    return Array.from(this.documentsMap.values());
  }
  
  async getDocumentsByType(type: string): Promise<Document[]> {
    return Array.from(this.documentsMap.values()).filter(doc => doc.type === type);
  }
  
  async getDocument(id: number): Promise<Document | undefined> {
    return this.documentsMap.get(id);
  }
  
  async createDocument(document: InsertDocument): Promise<Document> {
    const id = this.currentId.documents++;
    const now = new Date();
    const newDocument: Document = {
      ...document,
      id,
      updatedAt: now,
      createdAt: now,
      description: document.description || null
    };
    this.documentsMap.set(id, newDocument);
    return newDocument;
  }
  
  // Implementación de stakeholders
  async getStakeholders(): Promise<Stakeholder[]> {
    return Array.from(this.stakeholdersMap.values());
  }
  
  async getStakeholder(id: number): Promise<Stakeholder | undefined> {
    return this.stakeholdersMap.get(id);
  }
  
  async createStakeholder(stakeholder: InsertStakeholder): Promise<Stakeholder> {
    const id = this.currentId.stakeholders++;
    const now = new Date();
    const newStakeholder: Stakeholder = {
      ...stakeholder,
      id,
      createdAt: now,
      contactEmail: stakeholder.contactEmail || null,
      contactPhone: stakeholder.contactPhone || null,
      description: stakeholder.description || null,
      contactPerson: stakeholder.contactPerson || null,
      isActive: stakeholder.isActive ?? true
    };
    this.stakeholdersMap.set(id, newStakeholder);
    return newStakeholder;
  }
  
  // Implementación de proyectos
  async getProjects(): Promise<Project[]> {
    return Array.from(this.projectsMap.values());
  }
  
  async getProjectsWithStatus(status: string): Promise<Project[]> {
    return Array.from(this.projectsMap.values()).filter(project => project.status === status);
  }
  
  async getExemplaryProjects(): Promise<Project[]> {
    return Array.from(this.projectsMap.values()).filter(project => project.isExemplary);
  }
  
  async getProject(id: number): Promise<Project | undefined> {
    return this.projectsMap.get(id);
  }
  
  async createProject(project: InsertProject): Promise<Project> {
    const id = this.currentId.projects++;
    const now = new Date();
    const newProject: Project = {
      ...project,
      id,
      createdAt: now,
      updatedAt: now,
      endDate: project.endDate || null,
      indicators: project.indicators || null,
      municipalityId: project.municipalityId || null,
      isExemplary: project.isExemplary || null
    };
    this.projectsMap.set(id, newProject);
    return newProject;
  }
  
  async updateProject(id: number, project: Partial<InsertProject>): Promise<Project | undefined> {
    const existingProject = this.projectsMap.get(id);
    if (!existingProject) return undefined;
    
    const now = new Date();
    const updatedProject = { 
      ...existingProject, 
      ...project,
      updatedAt: now 
    };
    this.projectsMap.set(id, updatedProject);
    return updatedProject;
  }
  
  // Implementación de eventos
  async getEvents(): Promise<Event[]> {
    return Array.from(this.eventsMap.values());
  }
  
  async getEvent(id: number): Promise<Event | undefined> {
    return this.eventsMap.get(id);
  }
  
  async getUpcomingEvents(): Promise<Event[]> {
    const now = new Date();
    return Array.from(this.eventsMap.values())
      .filter(event => new Date(event.eventDate) >= now)
      .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
  }
  
  async createEvent(event: InsertEvent): Promise<Event> {
    const id = this.currentId.events++;
    const now = new Date();
    const newEvent: Event = {
      ...event,
      id,
      createdAt: now,
      duration: event.duration || null,
      capacity: event.capacity || null,
      isVirtual: event.isVirtual || null,
      virtualLink: event.virtualLink || null,
      citCenterId: event.citCenterId || null,
      eventType: event.eventType || "general",
      color: event.color || null
    };
    this.eventsMap.set(id, newEvent);
    return newEvent;
  }

  async updateEvent(id: number, event: Partial<InsertEvent>): Promise<Event | undefined> {
    const existingEvent = this.eventsMap.get(id);
    if (!existingEvent) return undefined;

    // Convertimos explícitamente los tipos para asegurar compatibilidad
    const eventData = {
      ...event
    };

    // Convertimos la fecha si fue proporcionada
    if (event.eventDate && typeof event.eventDate === 'string') {
      eventData.eventDate = new Date(event.eventDate);
    }

    // Aseguramos que todos los campos numéricos sean números
    if (event.capacity !== undefined) {
      eventData.capacity = Number(event.capacity);
    }

    if (event.duration !== undefined) {
      eventData.duration = Number(event.duration);
    }

    if (event.citCenterId !== undefined) {
      if (event.citCenterId === 0 || 
          (typeof event.citCenterId === 'string' && event.citCenterId === "0")) {
        eventData.citCenterId = null;
      } else {
        eventData.citCenterId = Number(event.citCenterId);
      }
    }

    const updatedEvent = { 
      ...existingEvent, 
      ...eventData
    };
    this.eventsMap.set(id, updatedEvent);
    return updatedEvent;
  }
  
  // Obtener eventos por centro CIT
  async getEventsByCITCenter(citCenterId: number): Promise<Event[]> {
    return Array.from(this.eventsMap.values())
      .filter(event => event.citCenterId === citCenterId);
  }
  
  // Obtener eventos del nodo principal (no asociados a un CIT Center)
  async getNodeEvents(): Promise<Event[]> {
    return Array.from(this.eventsMap.values())
      .filter(event => event.citCenterId === null);
  }
  
  // Eliminar un evento
  async deleteEvent(id: number): Promise<boolean> {
    const exists = this.eventsMap.has(id);
    if (!exists) return false;
    
    // Eliminar el evento
    const deleted = this.eventsMap.delete(id);
    
    // También podríamos eliminar todas las inscripciones asociadas al evento
    // const registrationsToDelete = Array.from(this.eventRegistrationsMap.values())
    //   .filter(registration => registration.eventId === id);
    
    // for (const registration of registrationsToDelete) {
    //   this.eventRegistrationsMap.delete(registration.id);
    // }
    
    return deleted;
  }
  
  // Implementación de inscripciones a eventos
  async getEventRegistrations(eventId: number): Promise<EventRegistration[]> {
    return Array.from(this.eventRegistrationsMap.values())
      .filter(registration => registration.eventId === eventId);
  }
  
  async getEventRegistration(id: number): Promise<EventRegistration | undefined> {
    return this.eventRegistrationsMap.get(id);
  }
  
  async createEventRegistration(registration: InsertEventRegistration): Promise<EventRegistration> {
    const id = this.currentId.eventRegistrations++;
    const now = new Date();
    const newRegistration: EventRegistration = {
      ...registration,
      id,
      registrationDate: now,
      attended: registration.attended || null
    };
    this.eventRegistrationsMap.set(id, newRegistration);
    return newRegistration;
  }
  
  // Implementación de municipios
  async getMunicipalities(): Promise<Municipality[]> {
    return Array.from(this.municipalitiesMap.values());
  }
  
  async getStrategicMunicipalities(): Promise<Municipality[]> {
    return Array.from(this.municipalitiesMap.values())
      .filter(municipality => municipality.isStrategic);
  }
  
  async getMunicipality(id: number): Promise<Municipality | undefined> {
    return this.municipalitiesMap.get(id);
  }
  
  async createMunicipality(municipality: InsertMunicipality): Promise<Municipality> {
    const id = this.currentId.municipalities++;
    const newMunicipality: Municipality = {
      ...municipality,
      id,
      latitude: municipality.latitude || null,
      longitude: municipality.longitude || null,
      population: municipality.population || null,
      area: municipality.area || null,
      isStrategic: municipality.isStrategic || null
    };
    this.municipalitiesMap.set(id, newMunicipality);
    return newMunicipality;
  }
  
  // Inicializar datos de ejemplo
  private initDemoData() {
    // Esta función se usa solo para desarrollo - En producción, los datos vendrían de la base de datos
    
    // Crear usuarios de ejemplo
    const adminUser = this.createUser({
      username: "admin",
      password: "admin123", // En producción usaríamos contraseñas hasheadas
      fullName: "Administrador Sistema",
      email: "admin@citgest.org",
      role: "admin",
    });
    
    const userNormal = this.createUser({
      username: "usuario",
      password: "usuario123",
      fullName: "Usuario General",
      email: "usuario@citgest.org",
      role: "user",
    });
    
    // Crear centros CIT de ejemplo
    createCITCenters(this.createCITCenter.bind(this));
    // Crear equipos de los centros CIT
    const miembro1_centro1 = this.createCITCenterTeamMember({
      citCenterId: 1, // CIT Teruel
      name: "Ana García Martínez",
      position: "Directora",
      description: "Doctora en Desarrollo Rural con más de 15 años de experiencia en gestión de proyectos de innovación territorial.",
      contactEmail: "agarcia@citteruel.org",
      imagePath: "/images/team/agarcia.jpg"
    });
    
    const miembro2_centro1 = this.createCITCenterTeamMember({
      citCenterId: 1, // CIT Teruel
      name: "Carlos Sánchez López",
      position: "Responsable de Proyectos",
      description: "Ingeniero agrónomo especializado en tecnologías aplicadas al sector primario.",
      contactEmail: "csanchez@citteruel.org",
      imagePath: "/images/team/csanchez.jpg"
    });
    
    const miembro3_centro1 = this.createCITCenterTeamMember({
      citCenterId: 1, // CIT Teruel
      name: "Laura Fernández Ruiz",
      position: "Técnica de Innovación",
      description: "Especialista en metodologías participativas y procesos de co-creación.",
      contactEmail: "lfernandez@citteruel.org",
      imagePath: "/images/team/lfernandez.jpg"
    });
    
    const miembro1_centro2 = this.createCITCenterTeamMember({
      citCenterId: 2, // CIT Badajoz
      name: "Javier Rodríguez Torres",
      position: "Director",
      description: "MBA con especialización en desarrollo regional. Amplia experiencia en gestión de fondos europeos.",
      contactEmail: "jrodriguez@citbadajoz.org",
      imagePath: "/images/team/jrodriguez.jpg"
    });
    
    const miembro2_centro2 = this.createCITCenterTeamMember({
      citCenterId: 2, // CIT Badajoz
      name: "Elena Moreno Gil",
      position: "Coordinadora de Alianzas",
      description: "Especialista en creación de redes y ecosistemas de innovación.",
      contactEmail: "emoreno@citbadajoz.org",
      imagePath: "/images/team/emoreno.jpg"
    });
    
    // Crear alianzas de los centros CIT
    const alianza1_centro1 = this.createCITCenterAlliance({
      citCenterId: 1, // CIT Teruel
      name: "Universidad de Zaragoza",
      type: "academia",
      description: "Colaboración en investigación aplicada y transferencia de conocimiento.",
      startDate: "2022-04-15",
      status: "activa",
      contactPerson: "Dr. Miguel Álvarez",
      contactEmail: "malvarez@unizar.es",
      logoPath: "/images/alliances/unizar.png"
    });
    
    const alianza2_centro1 = this.createCITCenterAlliance({
      citCenterId: 1, // CIT Teruel
      name: "Cooperativa Agrícola Teruel",
      type: "privada",
      description: "Alianza para la implementación de tecnologías en el sector agrícola.",
      startDate: "2023-02-10",
      status: "activa",
      contactPerson: "Lucía Pérez",
      contactEmail: "lperez@coopteruel.com",
      logoPath: "/images/alliances/coopteruel.png"
    });
    
    const alianza1_centro2 = this.createCITCenterAlliance({
      citCenterId: 2, // CIT Badajoz
      name: "Junta de Extremadura",
      type: "pública",
      description: "Marco de colaboración para el desarrollo de políticas de innovación territorial.",
      startDate: "2021-10-05",
      status: "activa",
      contactPerson: "Manuel Vega",
      contactEmail: "mvega@juntaex.es",
      logoPath: "/images/alliances/juntaex.png"
    });
    
    // Crear líneas de trabajo de los centros CIT
    const linea1_centro1 = this.createCITCenterWorkLine({
      citCenterId: 1, // CIT Teruel
      name: "Digitalización del sector agroalimentario",
      description: "Implementación de tecnologías digitales en la cadena de valor agroalimentaria.",
      objectives: "Mejorar la productividad, optimizar recursos, reducir el impacto ambiental.",
      status: "activa",
      responsibleId: 2, // Carlos Sánchez
      startDate: "2022-06-01"
    });
    
    const linea2_centro1 = this.createCITCenterWorkLine({
      citCenterId: 1, // CIT Teruel
      name: "Turismo sostenible e innovador",
      description: "Desarrollo de nuevos modelos de turismo rural basados en la identidad territorial.",
      objectives: "Diversificar la economía local, preservar el patrimonio cultural, generar nuevas oportunidades de empleo.",
      status: "activa",
      responsibleId: 3, // Laura Fernández
      startDate: "2023-03-15"
    });
    
    const linea1_centro2 = this.createCITCenterWorkLine({
      citCenterId: 2, // CIT Badajoz
      name: "Hub de emprendimiento rural",
      description: "Creación de espacios de coworking y aceleración de proyectos en entornos rurales.",
      objectives: "Atraer y retener talento, generar nuevas iniciativas empresariales, crear redes de colaboración.",
      status: "activa",
      responsibleId: 4, // Javier Rodríguez
      startDate: "2022-09-01"
    });
    
    // Crear documentos de ejemplo
    const doc1 = this.createDocument({
      title: "Guía de Innovación Territorial",
      description: "Documento con lineamientos para la innovación en territorios rurales",
      type: "guía",
      filePath: "/documentos/guia-innovacion-v1.pdf",
      fileType: "application/pdf",
      uploadedBy: 1, // admin
    });
    
    const doc2 = this.createDocument({
      title: "Normativa de Centros CIT 2025",
      description: "Marco regulatorio oficial para los centros de innovación territorial",
      type: "normativa",
      filePath: "/documentos/normativa-cit-2025.pdf",
      fileType: "application/pdf",
      uploadedBy: 1, // admin
    });
    
    const doc3 = this.createDocument({
      title: "Informe anual de impacto territorial",
      type: "reporte",
      filePath: "/documentos/informe-2024.pdf",
      fileType: "application/pdf",
      uploadedBy: 2, // usuario
    });
    
    // Crear stakeholders de ejemplo
    const stakeholder1 = this.createStakeholder({
      name: "Ministerio de Innovación",
      type: "gobierno",
      contactPerson: "Dra. María López",
      contactEmail: "mlopez@gobierno.org",
      contactPhone: "+34 911 222 333",
      description: "Entidad gubernamental encargada de las políticas de innovación",
      isActive: true,
    });
    
    const stakeholder2 = this.createStakeholder({
      name: "Universidad Politécnica",
      type: "academia",
      contactPerson: "Dr. Carlos Martínez",
      contactEmail: "cmartinez@unipolitecnica.edu",
      description: "Institución educativa con foco en investigación aplicada",
      isActive: true,
    });
    
    const stakeholder3 = this.createStakeholder({
      name: "Asociación de Municipios",
      type: "sociedad civil",
      contactEmail: "info@asocmunicipios.org",
      isActive: true,
    });
    
    // Crear municipios de ejemplo
    const municipio1 = this.createMunicipality({
      name: "San Martín de la Vega",
      population: 18952,
      area: 105,
      isStrategic: true,
      latitude: "40.2085",
      longitude: "-3.5681",
    });
    
    const municipio2 = this.createMunicipality({
      name: "Villaverde de Montejo",
      population: 823,
      area: 25,
      isStrategic: false,
      latitude: "41.5229",
      longitude: "-3.6742",
    });
    
    const municipio3 = this.createMunicipality({
      name: "Almazán",
      population: 4500,
      area: 166,
      isStrategic: true,
      latitude: "41.4836",
      longitude: "-2.5307",
    });
    
    // Crear proyectos de ejemplo - con estados específicos para clasificación
    const proyecto1 = this.createProject({
      name: "Plataforma de Innovación Abierta",
      description: "Sistema colaborativo para conectar emprendedores, investigadores y empresas locales",
      responsibleId: 1, // admin
      status: "activo", // En ejecución
      startDate: "2025-01-15",
      endDate: "2025-12-31", 
      indicators: {
        "usuarios_registrados": 120,
        "ideas_generadas": 45,
        "proyectos_iniciados": 18
      },
      municipalityId: 1, // San Martín de la Vega
      citCenterId: 1, // CIT Teruel
      isExemplary: true,
    });
    
    const proyecto2 = this.createProject({
      name: "Red de Sensores Agrícolas",
      description: "Implementación de sensores IoT para monitoreo de cultivos en la región",
      responsibleId: 2, // usuario
      status: "activo", // En ejecución
      startDate: "2025-02-01",
      endDate: "2025-10-30",
      indicators: {
        "hectareas_cubiertas": 250,
        "sensores_instalados": 45,
        "agricultores_capacitados": 28
      },
      municipalityId: 3, // Almazán
      citCenterId: 2, // CIT Badajoz
    });
    
    const proyecto3 = this.createProject({
      name: "Laboratorio Digital Comunitario",
      description: "Espacio de co-creación y fabricación digital para comunidades locales",
      responsibleId: 1, // admin
      status: "planificación", // En planificación
      startDate: "2025-05-01",
      endDate: "2026-04-30",
      municipalityId: 2, // Villaverde de Montejo
      citCenterId: 3, // CIT Cuenca
      isExemplary: true,
    });
    
    // Añadimos más proyectos para tener más datos para las estadísticas
    const proyecto4 = this.createProject({
      name: "Sistema de Gestión Hídrica Inteligente",
      description: "Optimización del uso de agua en agricultura mediante IA y sensores",
      responsibleId: 1, // admin
      status: "activo", // En ejecución
      startDate: "2025-03-15",
      endDate: "2026-03-14",
      indicators: {
        "ahorro_agua": "30%",
        "parcelas_monitorizadas": 15,
        "eficiencia_riego": "42%"
      },
      municipalityId: 1, // San Martín de la Vega
      citCenterId: 4, // CIT Lab Badajoz
    });
    
    const proyecto5 = this.createProject({
      name: "Hub Rural de Emprendimiento",
      description: "Centro de recursos y formación para emprendedores en zonas rurales",
      responsibleId: 2, // usuario
      status: "planificación", // En planificación
      startDate: "2025-06-01",
      municipalityId: 2, // Villaverde de Montejo
      citCenterId: 1, // CIT Teruel
    });
    
    const proyecto6 = this.createProject({
      name: "Observatorio Territorial de Innovación",
      description: "Sistema de seguimiento y análisis de tendencias de innovación territorial",
      responsibleId: 1, // admin
      status: "completado", // Terminado
      startDate: "2024-04-10",
      endDate: "2025-02-28",
      indicators: {
        "informes_publicados": 12,
        "indicadores_monitorizados": 26,
        "territorios_analizados": 8
      },
      municipalityId: 3, // Almazán
      citCenterId: 2, // CIT Badajoz
    });
    
    const proyecto7 = this.createProject({
      name: "Programa de Digitalización PYME Rural",
      description: "Asistencia técnica y formación para la transformación digital de pequeñas empresas",
      responsibleId: 2, // usuario
      status: "completado", // Terminado
      startDate: "2024-06-15",
      endDate: "2025-01-31",
      indicators: {
        "empresas_participantes": 34,
        "horas_formación": 220,
        "soluciones_implementadas": 48
      },
      municipalityId: 1, // San Martín de la Vega
      citCenterId: 4, // CIT Lab Badajoz
    });
    
    // Crear eventos de ejemplo
    // Helper para manejar fechas de eventos
    const formatDate = (date: Date): Date => {
      return date; // Mantenemos el objeto Date original
    };
    
    const fechaHoy = new Date();
    const fecha7dias = new Date(fechaHoy.getTime() + 7 * 24 * 60 * 60 * 1000);
    const fecha14dias = new Date(fechaHoy.getTime() + 14 * 24 * 60 * 60 * 1000);
    const fecha3dias = new Date(fechaHoy.getTime() + 3 * 24 * 60 * 60 * 1000);
    
    const evento1 = this.createEvent({
      title: "Workshop: Innovación territorial participativa",
      description: "Taller práctico sobre metodologías de innovación territorial con enfoque participativo",
      location: "Sede CIT Norte",
      eventDate: formatDate(fecha7dias),
      duration: 180, // 3 horas
      capacity: 30,
      organizerId: 1, // admin
      citCenterId: 1, // CIT Teruel
      eventType: "taller",
      color: "#4f46e5" // indigo-600
    });
    
    const evento2 = this.createEvent({
      title: "Seminario virtual: Financiación de proyectos rurales",
      description: "Presentación de oportunidades de financiación para iniciativas de desarrollo rural",
      location: "Online",
      eventDate: formatDate(fecha14dias),
      isVirtual: true,
      virtualLink: "https://meet.citgest.org/seminario-financiacion",
      organizerId: 2, // usuario
      citCenterId: 2, // CIT Badajoz
      eventType: "seminario",
      color: "#059669" // emerald-600
    });
    
    const evento3 = this.createEvent({
      title: "Presentación de resultados: Proyectos piloto 2024",
      description: "Presentación oficial de los resultados de los proyectos piloto realizados durante 2024",
      location: "Salón de actos, Ministerio de Innovación",
      eventDate: formatDate(fecha3dias),
      duration: 240, // 4 horas
      organizerId: 1, // admin
      citCenterId: null, // Evento del NODO principal
      eventType: "presentación",
      color: "#d97706" // amber-600
    });
    
    // Más eventos para tener un calendario más poblado
    const fechaMesTras = new Date(fechaHoy.getTime() + 30 * 24 * 60 * 60 * 1000);
    const fecha10dias = new Date(fechaHoy.getTime() + 10 * 24 * 60 * 60 * 1000);
    const fecha20dias = new Date(fechaHoy.getTime() + 20 * 24 * 60 * 60 * 1000);
    
    // Fechas específicas para abril 2025
    const abril01 = new Date(2025, 3, 1, 10, 0); // 1 de abril de 2025, 10:00 AM
    const abril03 = new Date(2025, 3, 3, 11, 0); // 3 de abril de 2025, 11:00 AM
    const abril05 = new Date(2025, 3, 5, 9, 0);  // 5 de abril de 2025, 9:00 AM
    const abril06 = new Date(2025, 3, 6, 15, 30); // 6 de abril de 2025, 15:30 PM
    const abril08 = new Date(2025, 3, 8, 16, 0); // 8 de abril de 2025, 16:00 PM
    const abril10 = new Date(2025, 3, 10, 9, 30); // 10 de abril de 2025, 9:30 AM
    const abril12 = new Date(2025, 3, 12, 11, 0); // 12 de abril de 2025, 11:00 AM
    const abril14 = new Date(2025, 3, 14, 14, 0); // 14 de abril de 2025, 14:00 PM
    const abril15 = new Date(2025, 3, 15, 17, 0); // 15 de abril de 2025, 17:00 PM
    const abril18 = new Date(2025, 3, 18, 16, 30); // 18 de abril de 2025, 16:30 PM
    const abril20 = new Date(2025, 3, 20, 10, 30); // 20 de abril de 2025, 10:30 AM
    const abril22 = new Date(2025, 3, 22, 13, 0); // 22 de abril de 2025, 13:00 PM
    const abril24 = new Date(2025, 3, 24, 9, 30); // 24 de abril de 2025, 9:30 AM
    const abril25 = new Date(2025, 3, 25, 12, 0); // 25 de abril de 2025, 12:00 PM
    const abril27 = new Date(2025, 3, 27, 10, 0); // 27 de abril de 2025, 10:00 AM
    const abril28 = new Date(2025, 3, 28, 18, 0); // 28 de abril de 2025, 18:00 PM
    const abril30 = new Date(2025, 3, 30, 11, 30); // 30 de abril de 2025, 11:30 AM
    
    const evento4 = this.createEvent({
      title: "Jornada de Networking Rural",
      description: "Encuentro para establecer conexiones entre emprendedores rurales y mentores",
      location: "Centro Cultural Teruel",
      eventDate: formatDate(fecha10dias),
      duration: 300, // 5 horas
      capacity: 50,
      organizerId: 1, // admin
      citCenterId: 1, // CIT Teruel
      eventType: "networking",
      color: "#4f46e5" // indigo-600
    });
    
    const evento5 = this.createEvent({
      title: "Webinar: Soluciones digitales para la España Vaciada",
      description: "Presentación de casos de éxito de digitalización en zonas despobladas",
      location: "Online",
      eventDate: formatDate(fecha20dias),
      isVirtual: true,
      virtualLink: "https://meet.citgest.org/webinar-digital",
      organizerId: 2, // usuario
      citCenterId: null, // NODO
      eventType: "webinar",
      color: "#d97706" // amber-600
    });
    
    const evento6 = this.createEvent({
      title: "Conferencia Anual de Innovación Territorial",
      description: "Evento principal de la red CIT con ponencias de expertos nacionales e internacionales",
      location: "Palacio de Congresos, Badajoz",
      eventDate: formatDate(fechaMesTras),
      duration: 480, // 8 horas
      capacity: 200,
      organizerId: 1, // admin
      citCenterId: 2, // CIT Badajoz
      eventType: "conferencia",
      color: "#059669" // emerald-600
    });
    
    // Nuevos eventos para abril 2025
    const evento7 = this.createEvent({
      title: "Taller de Inteligencia Artificial aplicada al sector agrícola",
      description: "Presentación de casos prácticos de IA para optimización de cultivos y gestión agraria",
      location: "Centro de Innovación Agraria, Jaén",
      eventDate: formatDate(abril01),
      duration: 240, // 4 horas
      capacity: 40,
      organizerId: 1, // admin
      citCenterId: 3, // CIT Jaén
      eventType: "taller",
      color: "#0ea5e9" // sky-500
    });
    
    const evento8 = this.createEvent({
      title: "Seminario: Financiación europea para proyectos rurales",
      description: "Análisis de las oportunidades de financiación a través de fondos europeos para territorios rurales",
      location: "Salón de Actos, Diputación Provincial",
      eventDate: formatDate(abril05),
      duration: 180, // 3 horas
      capacity: 65,
      organizerId: 2, // usuario
      citCenterId: 4, // Otro CIT
      eventType: "seminario",
      color: "#ec4899" // pink-500
    });
    
    const evento9 = this.createEvent({
      title: "Reunión de coordinación: Red de Centros CIT",
      description: "Encuentro trimestral de coordinación entre los diferentes Centros de Innovación Territorial",
      location: "Online",
      eventDate: formatDate(abril08),
      isVirtual: true,
      virtualLink: "https://meet.citgest.org/coordinacion-redcit",
      duration: 120, // 2 horas
      organizerId: 1, // admin
      citCenterId: null, // NODO
      eventType: "reunión",
      color: "#8b5cf6" // violet-500
    });
    
    const evento10 = this.createEvent({
      title: "Presentación: Plataforma de comercio local digital",
      description: "Presentación del marketplace digital para productos locales y artesanales",
      location: "Casa de la Cultura, Teruel",
      eventDate: formatDate(abril12),
      duration: 90, // 1.5 horas
      capacity: 80,
      organizerId: 1, // admin
      citCenterId: 1, // CIT Teruel
      eventType: "presentación",
      color: "#f97316" // orange-500
    });
    
    const evento11 = this.createEvent({
      title: "Curso: Marketing digital para emprendedores rurales",
      description: "Formación intensiva en estrategias de marketing digital adaptadas a negocios rurales",
      location: "Centro de Formación Empresarial, Badajoz",
      eventDate: formatDate(abril15),
      duration: 360, // 6 horas
      capacity: 25,
      organizerId: 2, // usuario
      citCenterId: 2, // CIT Badajoz
      eventType: "curso",
      color: "#84cc16" // lime-500
    });
    
    const evento12 = this.createEvent({
      title: "Mesa redonda: Turismo rural sostenible",
      description: "Debate entre expertos sobre modelos de turismo sostenible para revitalizar zonas rurales",
      location: "Hotel Rural El Mirador, Sierra Norte",
      eventDate: formatDate(abril20),
      duration: 150, // 2.5 horas
      capacity: 35,
      organizerId: 1, // admin
      citCenterId: 3, // CIT Jaén
      eventType: "debate",
      color: "#14b8a6" // teal-500
    });
    
    const evento13 = this.createEvent({
      title: "Jornada: Digitalización de servicios municipales",
      description: "Presentación de soluciones digitales para la modernización de administraciones locales",
      location: "Sede CIT Extremadura",
      eventDate: formatDate(abril25),
      duration: 270, // 4.5 horas
      capacity: 45,
      organizerId: 2, // usuario
      citCenterId: null, // NODO 
      eventType: "jornada",
      color: "#6366f1" // indigo-500
    });
    
    const evento14 = this.createEvent({
      title: "Hackathon: Soluciones para la España rural",
      description: "Competición tecnológica para desarrollar aplicaciones que resuelvan desafíos rurales",
      location: "Campus Tecnológico, Universidad de Granada",
      eventDate: formatDate(abril28),
      duration: 720, // 12 horas
      capacity: 100,
      organizerId: 1, // admin
      citCenterId: 4, // Otro CIT
      eventType: "hackathon",
      color: "#ef4444" // red-500
    });
    
    // Eventos adicionales en abril
    const evento15 = this.createEvent({
      title: "Taller: Gestión del agua en entornos rurales",
      description: "Presentación de tecnologías innovadoras para la gestión sostenible del agua en zonas rurales",
      location: "Centro de Interpretación Ambiental, Teruel",
      eventDate: formatDate(abril03),
      duration: 180, // 3 horas
      capacity: 35,
      organizerId: 1, // admin
      citCenterId: 1, // CIT Teruel
      eventType: "taller",
      color: "#0ea5e9" // sky-500
    });
    
    const evento16 = this.createEvent({
      title: "Demostración: Drones para agricultura de precisión",
      description: "Demostración práctica del uso de drones para monitorización de cultivos y optimización de recursos",
      location: "Finca Experimental, Jaén",
      eventDate: formatDate(abril06),
      duration: 210, // 3.5 horas
      capacity: 30,
      organizerId: 2, // usuario
      citCenterId: 3, // CIT Jaén
      eventType: "demostración",
      color: "#84cc16" // lime-500
    });
    
    const evento17 = this.createEvent({
      title: "Conferencia: Bioeconomía circular en zonas rurales",
      description: "Ponencias sobre oportunidades de la economía circular para el desarrollo rural sostenible",
      location: "Auditorio Municipal, Badajoz",
      eventDate: formatDate(abril10),
      duration: 240, // 4 horas
      capacity: 120,
      organizerId: 1, // admin
      citCenterId: 2, // CIT Badajoz
      eventType: "conferencia",
      color: "#059669" // emerald-600
    });
    
    const evento18 = this.createEvent({
      title: "Seminario: Vivienda rural y repoblación",
      description: "Análisis de modelos exitosos de rehabilitación y promoción de vivienda en entornos rurales",
      location: "Centro Cívico, Soria",
      eventDate: formatDate(abril14),
      duration: 180, // 3 horas
      capacity: 50,
      organizerId: 2, // usuario
      citCenterId: 5, // CIT Soria (otro CIT)
      eventType: "seminario",
      color: "#8b5cf6" // violet-500
    });
    
    const evento19 = this.createEvent({
      title: "Reunión: Grupo de trabajo sobre energías renovables",
      description: "Encuentro del grupo de trabajo sobre implementación de energías renovables en municipios rurales",
      location: "Online",
      eventDate: formatDate(abril18),
      isVirtual: true,
      virtualLink: "https://meet.citgest.org/grupo-renovables",
      duration: 120, // 2 horas
      organizerId: 1, // admin
      citCenterId: null, // NODO
      eventType: "reunión",
      color: "#6366f1" // indigo-500
    });
    
    const evento20 = this.createEvent({
      title: "Foro: Emprendimiento femenino en entornos rurales",
      description: "Debate y networking entre emprendedoras rurales y expertas en desarrollo empresarial",
      location: "Casa de la Mujer, Teruel",
      eventDate: formatDate(abril22),
      duration: 300, // 5 horas
      capacity: 45,
      organizerId: 2, // usuario
      citCenterId: 1, // CIT Teruel
      eventType: "foro",
      color: "#ec4899" // pink-500
    });
    
    const evento21 = this.createEvent({
      title: "Curso: Gestión de proyectos de innovación territorial",
      description: "Formación especializada en metodologías ágiles para la gestión de proyectos de innovación rural",
      location: "Centro de Formación Digital, Cuenca",
      eventDate: formatDate(abril24),
      duration: 360, // 6 horas
      capacity: 25,
      organizerId: 1, // admin
      citCenterId: 6, // CIT Cuenca (otro CIT)
      eventType: "curso",
      color: "#14b8a6" // teal-500
    });
    
    const evento22 = this.createEvent({
      title: "Visita guiada: Experiencias de éxito en digitalización rural",
      description: "Recorrido por iniciativas exitosas de digitalización en la comarca",
      location: "Varios municipios, Extremadura",
      eventDate: formatDate(abril27),
      duration: 300, // 5 horas
      capacity: 20,
      organizerId: 2, // usuario
      citCenterId: 2, // CIT Badajoz
      eventType: "visita",
      color: "#f97316" // orange-500
    });
    
    const evento23 = this.createEvent({
      title: "Panel de expertos: Reto demográfico y políticas públicas",
      description: "Debate entre responsables políticos y expertos sobre estrategias contra la despoblación",
      location: "Ministerio para la Transición Ecológica, Madrid",
      eventDate: formatDate(abril30),
      duration: 180, // 3 horas
      capacity: 80,
      organizerId: 1, // admin
      citCenterId: null, // NODO
      eventType: "panel",
      color: "#d97706" // amber-600
    });
    
    // Crear inscripciones a eventos de ejemplo
    const inscripcion1 = this.createEventRegistration({
      eventId: 1, // Workshop
      userId: 2, // usuario
      attended: null,
    });
    
    const inscripcion2 = this.createEventRegistration({
      eventId: 2, // Seminario virtual
      userId: 1, // admin
      attended: null,
    });
    
    // Inicializamos los datos demo en initDemoData, no aquí
  }
}

// Crear la instancia primero
const memStorage = new MemStorage();

// Aplicar las implementaciones para permitir el uso de los métodos
applyStorageImplementations(memStorage);

// Inicializar los datos demo después de aplicar las implementaciones
memStorage.initDemoSurveys();
memStorage.initDemoActions();

// Crear copia de seguridad del memStorage original por si necesitamos volver a él
export const memStorageBackup = memStorage;

// Exportar la instancia de PostgreSQL para producción
export const storage = postgresStorage;