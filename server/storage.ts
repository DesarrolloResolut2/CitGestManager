import { 
  users, type User, type InsertUser, 
  citCenters, type CITCenter, type InsertCITCenter,
  documents, type Document, type InsertDocument,
  stakeholders, type Stakeholder, type InsertStakeholder,
  projects, type Project, type InsertProject,
  events, type Event, type InsertEvent,
  eventRegistrations, type EventRegistration, type InsertEventRegistration,
  municipalities, type Municipality, type InsertMunicipality
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

// Creamos el tipo MemoryStore
const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // Usuarios
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Centros CIT
  getCITCenters(): Promise<CITCenter[]>;
  getCITCenter(id: number): Promise<CITCenter | undefined>;
  createCITCenter(center: InsertCITCenter): Promise<CITCenter>;
  updateCITCenter(id: number, center: Partial<InsertCITCenter>): Promise<CITCenter | undefined>;
  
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
  createEvent(event: InsertEvent): Promise<Event>;
  
  // Inscripciones a eventos
  getEventRegistrations(eventId: number): Promise<EventRegistration[]>;
  getEventRegistration(id: number): Promise<EventRegistration | undefined>;
  createEventRegistration(registration: InsertEventRegistration): Promise<EventRegistration>;
  
  // Municipios
  getMunicipalities(): Promise<Municipality[]>;
  getStrategicMunicipalities(): Promise<Municipality[]>;
  getMunicipality(id: number): Promise<Municipality | undefined>;
  createMunicipality(municipality: InsertMunicipality): Promise<Municipality>;
  
  sessionStore: session.Store;
}

export class MemStorage implements IStorage {
  private usersMap: Map<number, User>;
  private citCentersMap: Map<number, CITCenter>;
  private documentsMap: Map<number, Document>;
  private stakeholdersMap: Map<number, Stakeholder>;
  private projectsMap: Map<number, Project>;
  private eventsMap: Map<number, Event>;
  private eventRegistrationsMap: Map<number, EventRegistration>;
  private municipalitiesMap: Map<number, Municipality>;
  
  sessionStore: session.Store;
  
  private currentId: {
    users: number;
    citCenters: number;
    documents: number;
    stakeholders: number;
    projects: number;
    events: number;
    eventRegistrations: number;
    municipalities: number;
  };

  constructor() {
    this.usersMap = new Map();
    this.citCentersMap = new Map();
    this.documentsMap = new Map();
    this.stakeholdersMap = new Map();
    this.projectsMap = new Map();
    this.eventsMap = new Map();
    this.eventRegistrationsMap = new Map();
    this.municipalitiesMap = new Map();
    
    this.currentId = {
      users: 1,
      citCenters: 1,
      documents: 1,
      stakeholders: 1,
      projects: 1,
      events: 1,
      eventRegistrations: 1,
      municipalities: 1,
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

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId.users++;
    const now = new Date();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: now,
      role: insertUser.role || 'user' // Valor por defecto
    };
    this.usersMap.set(id, user);
    return user;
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
    const citCenter: CITCenter = {
      ...center,
      id,
      createdAt: now,
      mission: center.mission || null,
      vision: center.vision || null,
      objectives: center.objectives || null,
      contactPhone: center.contactPhone || null,
      latitude: center.latitude || null,
      longitude: center.longitude || null
    };
    this.citCentersMap.set(id, citCenter);
    return citCenter;
  }
  
  async updateCITCenter(id: number, center: Partial<InsertCITCenter>): Promise<CITCenter | undefined> {
    const existingCenter = this.citCentersMap.get(id);
    if (!existingCenter) return undefined;
    
    const updatedCenter = { ...existingCenter, ...center };
    this.citCentersMap.set(id, updatedCenter);
    return updatedCenter;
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
      virtualLink: event.virtualLink || null
    };
    this.eventsMap.set(id, newEvent);
    return newEvent;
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
  }
}

export const storage = new MemStorage();