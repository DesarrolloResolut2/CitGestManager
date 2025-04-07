import { SupportTicket, InsertSupportTicket } from "@shared/schema";
import { storage } from "./storage";

// Asegurarse de que tenemos acceso a los métodos del storage
import "./storageImplementation";
import crypto from "crypto";

// Función para generar un ID único de ticket
export function generateTicketId(): string {
  // Formato: YYYY-MM-random (ej: 2025-04-ABC123)
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  
  return `${year}-${month}-${randomPart}`;
}

// Función para calcular métricas de tiempo de respuesta
export async function calculateResponseTimeMetrics(period: string = 'last30days'): Promise<{
  averageResponseTimeHours: number;
  percentResponseWithin24h: number;
}> {
  // Obtener todos los tickets
  const tickets = await storage.getSupportTickets();
  
  // Filtrar por período (implementar lógica según period)
  const filteredTickets = filterTicketsByPeriod(tickets, period);
  
  // Filtrar los tickets que tienen tiempo de primera respuesta
  const ticketsWithResponse = filteredTickets.filter(ticket => ticket.firstResponseAt !== null);
  
  // Si no hay tickets con respuesta, devolver valores por defecto
  if (ticketsWithResponse.length === 0) {
    return {
      averageResponseTimeHours: 0,
      percentResponseWithin24h: 0
    };
  }
  
  // Calcular tiempos de respuesta en horas
  const responseTimes = ticketsWithResponse.map(ticket => {
    const createdAt = new Date(ticket.createdAt);
    const firstResponseAt = new Date(ticket.firstResponseAt!);
    return (firstResponseAt.getTime() - createdAt.getTime()) / (1000 * 60 * 60); // Horas
  });
  
  // Calcular promedio
  const averageResponseTimeHours = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
  
  // Calcular porcentaje de respuestas en menos de 24 horas
  const responsesWithin24h = responseTimes.filter(time => time <= 24).length;
  const percentResponseWithin24h = (responsesWithin24h / ticketsWithResponse.length) * 100;
  
  return {
    averageResponseTimeHours,
    percentResponseWithin24h
  };
}

// Función para calcular métricas de FCR (First Contact Resolution)
export async function calculateFCRMetrics(period: string = 'last30days'): Promise<{
  fcrRate: number;
}> {
  // Obtener todos los tickets
  const tickets = await storage.getSupportTickets();
  
  // Filtrar por período
  const filteredTickets = filterTicketsByPeriod(tickets, period);
  
  // Filtrar los tickets que están resueltos o cerrados
  const resolvedTickets = filteredTickets.filter(ticket => 
    ticket.status === 'resuelto' || ticket.status === 'cerrado'
  );
  
  // Si no hay tickets resueltos, devolver valor por defecto
  if (resolvedTickets.length === 0) {
    return {
      fcrRate: 0
    };
  }
  
  // Contar tickets resueltos en el primer contacto
  const fcrTickets = resolvedTickets.filter(ticket => ticket.firstContactResolution);
  
  // Calcular tasa FCR
  const fcrRate = (fcrTickets.length / resolvedTickets.length) * 100;
  
  return {
    fcrRate
  };
}

// Función para calcular tickets por canal
export async function calculateTicketsByChannel(period: string = 'last30days'): Promise<{
  [channel: string]: number;
}> {
  // Obtener todos los tickets
  const tickets = await storage.getSupportTickets();
  
  // Filtrar por período
  const filteredTickets = filterTicketsByPeriod(tickets, period);
  
  // Crear contador por canal
  const channelCounts: { [channel: string]: number } = {
    'app_form': 0,
    'email': 0,
    'chat': 0,
    'phone_call': 0,
    'other': 0
  };
  
  // Contar tickets por canal
  filteredTickets.forEach(ticket => {
    if (channelCounts[ticket.channel] !== undefined) {
      channelCounts[ticket.channel]++;
    } else {
      channelCounts['other']++;
    }
  });
  
  return channelCounts;
}

// Función auxiliar para filtrar tickets por período
function filterTicketsByPeriod(tickets: SupportTicket[], period: string): SupportTicket[] {
  const today = new Date();
  const startDate = new Date();
  
  switch (period) {
    case 'last7days':
      startDate.setDate(today.getDate() - 7);
      break;
    case 'last30days':
      startDate.setDate(today.getDate() - 30);
      break;
    case 'last90days':
      startDate.setDate(today.getDate() - 90);
      break;
    case 'thisYear':
      startDate.setMonth(0);
      startDate.setDate(1);
      break;
    default:
      startDate.setDate(today.getDate() - 30); // Por defecto 30 días
  }
  
  return tickets.filter(ticket => new Date(ticket.createdAt) >= startDate);
}