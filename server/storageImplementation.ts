import { MemStorage } from "./storage";
import { generateTicketId } from "./supportLogic";
import {
  SupportTicket, InsertSupportTicket,
  Survey, InsertSurvey,
  SurveyQuestion, InsertSurveyQuestion,
  SurveyResponse, InsertSurveyResponse,
  SurveyAnswer, InsertSurveyAnswer,
  CitAction, InsertCitAction
} from "@shared/schema";

// Ampliar el tipo MemStorage para permitir acceso dinámico a las propiedades
declare module "./storage" {
  interface MemStorage {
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
  }
}

// Implementación de tickets de soporte
export function implementSupportTicketMethods(storage: MemStorage) {
  // Obtener todos los tickets
  storage.getSupportTickets = async function(): Promise<SupportTicket[]> {
    return Array.from(this.supportTicketsMap.values());
  };

  // Obtener un ticket por ID
  storage.getSupportTicket = async function(id: number): Promise<SupportTicket | undefined> {
    return this.supportTicketsMap.get(id);
  };

  // Obtener un ticket por ticketId (código único)
  storage.getSupportTicketByTicketId = async function(ticketId: string): Promise<SupportTicket | undefined> {
    return Array.from(this.supportTicketsMap.values()).find(
      ticket => ticket.ticketId === ticketId
    );
  };

  // Obtener tickets por estado
  storage.getSupportTicketsByStatus = async function(status: string): Promise<SupportTicket[]> {
    return Array.from(this.supportTicketsMap.values())
      .filter(ticket => ticket.status === status);
  };

  // Obtener tickets asignados a un usuario
  storage.getSupportTicketsByAssignedTo = async function(userId: number): Promise<SupportTicket[]> {
    return Array.from(this.supportTicketsMap.values())
      .filter(ticket => ticket.assignedTo === userId);
  };

  // Obtener tickets por canal
  storage.getSupportTicketsByChannel = async function(channel: string): Promise<SupportTicket[]> {
    return Array.from(this.supportTicketsMap.values())
      .filter(ticket => ticket.channel === channel);
  };

  // Crear un nuevo ticket
  storage.createSupportTicket = async function(ticket: InsertSupportTicket): Promise<SupportTicket> {
    const id = this.currentId.supportTickets++;
    const now = new Date();
    const ticketId = generateTicketId(); // Generar un ID único para el ticket
    
    const newTicket: SupportTicket = {
      ...ticket,
      id,
      ticketId,
      createdAt: now,
      firstResponseAt: null,
      resolvedAt: null,
      firstContactResolution: false,
      status: ticket.status || 'nuevo',
      tags: ticket.tags || [],
      userId: ticket.userId || null,
      assignedTo: ticket.assignedTo || null,
      resolutionNotes: ticket.resolutionNotes || null
    };
    
    this.supportTicketsMap.set(id, newTicket);
    return newTicket;
  };

  // Actualizar un ticket
  storage.updateSupportTicket = async function(id: number, ticket: Partial<SupportTicket>): Promise<SupportTicket | undefined> {
    const existingTicket = this.supportTicketsMap.get(id);
    if (!existingTicket) return undefined;
    
    // Si estamos cambiando el estado a 'resuelto' o 'cerrado' y no hay fecha de resolución, la establecemos
    if ((ticket.status === 'resuelto' || ticket.status === 'cerrado') && 
        !existingTicket.resolvedAt && !ticket.resolvedAt) {
      ticket.resolvedAt = new Date();
    }
    
    // Si es la primera asignación a un agente y estamos marcando la primera respuesta
    if (ticket.firstResponseAt && !existingTicket.firstResponseAt) {
      ticket.firstResponseAt = new Date();
    }
    
    const updatedTicket = { ...existingTicket, ...ticket };
    this.supportTicketsMap.set(id, updatedTicket);
    return updatedTicket;
  };
}

// Implementación de encuestas
export function implementSurveyMethods(storage: MemStorage) {
  // Obtener todas las encuestas
  storage.getSurveys = async function(): Promise<Survey[]> {
    return Array.from(this.surveysMap.values());
  };

  // Obtener encuestas activas
  storage.getActiveSurveys = async function(): Promise<Survey[]> {
    return Array.from(this.surveysMap.values())
      .filter(survey => survey.isActive);
  };

  // Obtener una encuesta por ID
  storage.getSurvey = async function(id: number): Promise<Survey | undefined> {
    return this.surveysMap.get(id);
  };

  // Crear una nueva encuesta
  storage.createSurvey = async function(survey: InsertSurvey): Promise<Survey> {
    const id = this.currentId.surveys++;
    const now = new Date();
    
    const newSurvey: Survey = {
      ...survey,
      id,
      createdAt: now,
      updatedAt: now,
      description: survey.description || null,
      isActive: survey.isActive === undefined ? true : survey.isActive
    };
    
    this.surveysMap.set(id, newSurvey);
    return newSurvey;
  };

  // Actualizar una encuesta
  storage.updateSurvey = async function(id: number, survey: Partial<InsertSurvey>): Promise<Survey | undefined> {
    const existingSurvey = this.surveysMap.get(id);
    if (!existingSurvey) return undefined;
    
    const now = new Date();
    const updatedSurvey = { 
      ...existingSurvey, 
      ...survey,
      updatedAt: now 
    };
    
    this.surveysMap.set(id, updatedSurvey);
    return updatedSurvey;
  };
}

// Implementación de preguntas de encuestas
export function implementSurveyQuestionMethods(storage: MemStorage) {
  // Obtener preguntas de una encuesta
  storage.getSurveyQuestions = async function(surveyId: number): Promise<SurveyQuestion[]> {
    return Array.from(this.surveyQuestionsMap.values())
      .filter(question => question.surveyId === surveyId)
      .sort((a, b) => a.order - b.order); // Ordenar por el campo order
  };

  // Obtener una pregunta por ID
  storage.getSurveyQuestion = async function(id: number): Promise<SurveyQuestion | undefined> {
    return this.surveyQuestionsMap.get(id);
  };

  // Crear una nueva pregunta
  storage.createSurveyQuestion = async function(question: InsertSurveyQuestion): Promise<SurveyQuestion> {
    const id = this.currentId.surveyQuestions++;
    const now = new Date();
    
    // Obtener todas las preguntas de la misma encuesta para determinar el orden
    const existingQuestions = await this.getSurveyQuestions(question.surveyId);
    const order = question.order || (existingQuestions.length > 0 
      ? Math.max(...existingQuestions.map(q => q.order)) + 1 
      : 1);
    
    const newQuestion: SurveyQuestion = {
      ...question,
      id,
      createdAt: now,
      order,
      options: question.options || [],
    };
    
    this.surveyQuestionsMap.set(id, newQuestion);
    return newQuestion;
  };

  // Actualizar una pregunta
  storage.updateSurveyQuestion = async function(id: number, question: Partial<InsertSurveyQuestion>): Promise<SurveyQuestion | undefined> {
    const existingQuestion = this.surveyQuestionsMap.get(id);
    if (!existingQuestion) return undefined;
    
    const updatedQuestion = { ...existingQuestion, ...question };
    this.surveyQuestionsMap.set(id, updatedQuestion);
    return updatedQuestion;
  };
}

// Implementación de respuestas a encuestas
export function implementSurveyResponseMethods(storage: MemStorage) {
  // Obtener respuestas de una encuesta
  storage.getSurveyResponses = async function(surveyId: number): Promise<SurveyResponse[]> {
    return Array.from(this.surveyResponsesMap.values())
      .filter(response => response.surveyId === surveyId);
  };

  // Obtener una respuesta por ID
  storage.getSurveyResponse = async function(id: number): Promise<SurveyResponse | undefined> {
    return this.surveyResponsesMap.get(id);
  };

  // Crear una nueva respuesta
  storage.createSurveyResponse = async function(response: InsertSurveyResponse): Promise<SurveyResponse> {
    const id = this.currentId.surveyResponses++;
    const now = new Date();
    
    const newResponse: SurveyResponse = {
      ...response,
      id,
      submittedAt: now,
      userId: response.userId || null
    };
    
    this.surveyResponsesMap.set(id, newResponse);
    return newResponse;
  };
}

// Implementación de respuestas a preguntas de encuestas
export function implementSurveyAnswerMethods(storage: MemStorage) {
  // Obtener respuestas a preguntas de una respuesta de encuesta
  storage.getSurveyAnswers = async function(responseId: number): Promise<SurveyAnswer[]> {
    return Array.from(this.surveyAnswersMap.values())
      .filter(answer => answer.responseId === responseId);
  };

  // Obtener una respuesta a pregunta por ID
  storage.getSurveyAnswer = async function(id: number): Promise<SurveyAnswer | undefined> {
    return this.surveyAnswersMap.get(id);
  };

  // Crear una nueva respuesta a pregunta
  storage.createSurveyAnswer = async function(answer: InsertSurveyAnswer): Promise<SurveyAnswer> {
    const id = this.currentId.surveyAnswers++;
    
    const newAnswer: SurveyAnswer = {
      ...answer,
      id,
      answerValueNumeric: answer.answerValueNumeric || null,
      answerValueText: answer.answerValueText || null
    };
    
    this.surveyAnswersMap.set(id, newAnswer);
    return newAnswer;
  };
}

// Implementación de acciones CIT
export function implementCitActionMethods(storage: MemStorage) {
  // Obtener todas las acciones CIT
  storage.getCitActions = async function(): Promise<CitAction[]> {
    return Array.from(this.citActionsMap.values());
  };

  // Obtener acciones CIT de un centro
  storage.getCitActionsByCitCenter = async function(citCenterId: number): Promise<CitAction[]> {
    return Array.from(this.citActionsMap.values())
      .filter(action => action.citCenterId === citCenterId);
  };

  // Obtener una acción CIT por ID
  storage.getCitAction = async function(id: number): Promise<CitAction | undefined> {
    return this.citActionsMap.get(id);
  };

  // Crear una nueva acción CIT
  storage.createCitAction = async function(action: InsertCitAction): Promise<CitAction> {
    const id = this.currentId.citActions++;
    const now = new Date();
    
    const newAction: CitAction = {
      ...action,
      id,
      createdAt: now,
      updatedAt: now,
      citCenterId: action.citCenterId || null,
      results: action.results || null
    };
    
    this.citActionsMap.set(id, newAction);
    return newAction;
  };

  // Actualizar una acción CIT
  storage.updateCitAction = async function(id: number, action: Partial<InsertCitAction>): Promise<CitAction | undefined> {
    const existingAction = this.citActionsMap.get(id);
    if (!existingAction) return undefined;
    
    const now = new Date();
    const updatedAction = { 
      ...existingAction, 
      ...action,
      updatedAt: now
    };
    
    this.citActionsMap.set(id, updatedAction);
    return updatedAction;
  };

  // Eliminar una acción CIT
  storage.deleteCitAction = async function(id: number): Promise<boolean> {
    const exists = this.citActionsMap.has(id);
    if (!exists) return false;
    
    return this.citActionsMap.delete(id);
  };
}

// Función para aplicar todas las implementaciones al objeto storage
export function applyStorageImplementations(storage: MemStorage) {
  implementSupportTicketMethods(storage);
  implementSurveyMethods(storage);
  implementSurveyQuestionMethods(storage);
  implementSurveyResponseMethods(storage);
  implementSurveyAnswerMethods(storage);
  implementCitActionMethods(storage);
}