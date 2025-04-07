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
    case 'thisyear':
    case 'thisYear':
      startDate.setMonth(0);
      startDate.setDate(1);
      break;
    default:
      startDate.setDate(today.getDate() - 30); // Por defecto 30 días
  }
  
  return tickets.filter(ticket => new Date(ticket.createdAt) >= startDate);
}

// Calcular métricas de tiempo de respuesta
export async function calculateResponseTimeMetrics(period: string = 'last30days') {
  const allTickets = await storage.getSupportTickets();
  const filteredTickets = filterTicketsByPeriod(allTickets, period);
  
  // Tickets con primera respuesta
  const ticketsWithResponse = filteredTickets.filter(
    ticket => ticket.firstResponseAt !== null
  );
  
  if (ticketsWithResponse.length === 0) {
    return {
      averageResponseTimeHours: 0,
      percentWithin24h: 0,
      totalTickets: filteredTickets.length,
      ticketsWithResponse: 0
    };
  }
  
  // Calcular tiempo de respuesta para cada ticket
  const responseTimes = ticketsWithResponse.map(ticket => {
    const createdAt = new Date(ticket.createdAt);
    // ticket.firstResponseAt ya fue filtrado para asegurar que no es null
    const respondedAt = ticket.firstResponseAt instanceof Date 
      ? ticket.firstResponseAt 
      : new Date(ticket.firstResponseAt!);
    const diffMs = respondedAt.getTime() - createdAt.getTime();
    return diffMs / (1000 * 60 * 60); // Convertir a horas
  });
  
  // Calcular promedio
  const averageResponseTimeHours = responseTimes.reduce((acc, time) => acc + time, 0) / responseTimes.length;
  
  // Calcular porcentaje respondidos en menos de 24h
  const within24h = responseTimes.filter(time => time <= 24).length;
  const percentWithin24h = (within24h / ticketsWithResponse.length) * 100;
  
  return {
    averageResponseTimeHours,
    percentWithin24h,
    totalTickets: filteredTickets.length,
    ticketsWithResponse: ticketsWithResponse.length
  };
}

// Calcular métricas de First Contact Resolution (FCR)
export async function calculateFCRMetrics(period: string = 'last30days') {
  const allTickets = await storage.getSupportTickets();
  const filteredTickets = filterTicketsByPeriod(allTickets, period);
  
  // Tickets resueltos
  const resolvedTickets = filteredTickets.filter(
    ticket => ticket.status === 'resuelto' || ticket.status === 'cerrado'
  );
  
  if (resolvedTickets.length === 0) {
    return {
      fcrRate: 0,
      totalResolvedTickets: 0,
      fcrTickets: 0
    };
  }
  
  // Tickets resueltos en primer contacto
  const fcrTickets = resolvedTickets.filter(ticket => ticket.firstContactResolution);
  
  // Calcular tasa FCR
  const fcrRate = (fcrTickets.length / resolvedTickets.length) * 100;
  
  return {
    fcrRate,
    totalResolvedTickets: resolvedTickets.length,
    fcrTickets: fcrTickets.length
  };
}

// Calcular métricas de tickets por canal
export async function calculateTicketsByChannel(period: string = 'last30days') {
  const allTickets = await storage.getSupportTickets();
  const filteredTickets = filterTicketsByPeriod(allTickets, period);
  
  // Inicializar contador por canal
  const channelCounts: Record<string, number> = {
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