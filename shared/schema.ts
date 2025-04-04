import { pgTable, text, serial, integer, boolean, timestamp, foreignKey, varchar, json, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Usuarios y autenticación
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("user"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

// Centros CIT (Directorio)
export const citCenters = pgTable("cit_centers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  mission: text("mission"),
  vision: text("vision"),
  objectives: text("objectives"),
  location: text("location").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone"),
  latitude: text("latitude"),
  longitude: text("longitude"),
  // Datos territoriales
  demographicData: json("demographic_data"), // Datos demográficos
  economicData: json("economic_data"), // Datos económicos
  infrastructureData: json("infrastructure_data"), // Datos de infraestructura
  associativeData: json("associative_data"), // Tejido asociativo
  // Datos adicionales para la visualización
  workLines: text("work_lines"), // Líneas de trabajo principales (texto separado por comas)
  allianceCount: integer("alliance_count"), // Número de alianzas
  teamSize: integer("team_size"), // Tamaño del equipo
  status: text("status").default("active"), // Estado del centro (activo, inactivo, etc.)
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCitCenterSchema = createInsertSchema(citCenters).omit({
  id: true,
  createdAt: true,
});

// Equipo de un centro CIT
export const citCenterTeamMembers = pgTable("cit_center_team_members", {
  id: serial("id").primaryKey(),
  citCenterId: integer("cit_center_id").notNull().references(() => citCenters.id),
  name: text("name").notNull(),
  position: text("position").notNull(),
  description: text("description"),
  contactEmail: text("contact_email"),
  imagePath: text("image_path"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCitCenterTeamMemberSchema = createInsertSchema(citCenterTeamMembers).omit({
  id: true,
  createdAt: true,
});

// Alianzas de un centro CIT
export const citCenterAlliances = pgTable("cit_center_alliances", {
  id: serial("id").primaryKey(),
  citCenterId: integer("cit_center_id").notNull().references(() => citCenters.id),
  name: text("name").notNull(),
  type: text("type").notNull(), // pública, privada, academia, etc.
  description: text("description"),
  startDate: date("start_date"),
  endDate: date("end_date"),
  status: text("status").notNull().default("activa"), // activa, finalizada, en negociación
  contactPerson: text("contact_person"),
  contactEmail: text("contact_email"),
  logoPath: text("logo_path"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCitCenterAllianceSchema = createInsertSchema(citCenterAlliances).omit({
  id: true,
  createdAt: true,
});

// Líneas de trabajo de un centro CIT
export const citCenterWorkLines = pgTable("cit_center_work_lines", {
  id: serial("id").primaryKey(),
  citCenterId: integer("cit_center_id").notNull().references(() => citCenters.id),
  name: text("name").notNull(),
  description: text("description").notNull(),
  objectives: text("objectives"),
  status: text("status").notNull().default("activa"), // activa, planificada, finalizada
  responsibleId: integer("responsible_id"), // id del miembro del equipo responsable
  startDate: date("start_date"),
  endDate: date("end_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCitCenterWorkLineSchema = createInsertSchema(citCenterWorkLines).omit({
  id: true,
  createdAt: true,
});

// Documentos
export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(), // normativa, protocolo, guía, reporte
  filePath: text("file_path").notNull(),
  fileType: text("file_type").notNull(),
  uploadedBy: integer("uploaded_by").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  updatedAt: true,
  createdAt: true,
});

// Stakeholders
export const stakeholders = pgTable("stakeholders", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // gobierno, empresa, academia, sociedad civil
  contactPerson: text("contact_person"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertStakeholderSchema = createInsertSchema(stakeholders).omit({
  id: true,
  createdAt: true,
});

// Proyectos
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  responsibleId: integer("responsible_id").notNull(),
  status: text("status").notNull(), // activo, pendiente, planificación, retrasado, completado
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  indicators: json("indicators"),
  municipalityId: integer("municipality_id"),
  isExemplary: boolean("is_exemplary").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Eventos
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  eventDate: timestamp("event_date").notNull(),
  duration: integer("duration"), // en minutos
  capacity: integer("capacity"),
  isVirtual: boolean("is_virtual").default(false),
  virtualLink: text("virtual_link"),
  organizerId: integer("organizer_id").notNull(),
  citCenterId: integer("cit_center_id"), // ID del CIT Center organizador, null si es evento de NODO
  eventType: text("event_type").default("general"), // Tipo de evento: general, taller, seminario, etc.
  color: text("color"), // Color para mostrar en el calendario
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

// Inscripciones a eventos
export const eventRegistrations = pgTable("event_registrations", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull(),
  userId: integer("user_id").notNull(),
  registrationDate: timestamp("registration_date").notNull().defaultNow(),
  attended: boolean("attended").default(false),
});

export const insertEventRegistrationSchema = createInsertSchema(eventRegistrations).omit({
  id: true,
  registrationDate: true,
});

// Municipios
export const municipalities = pgTable("municipalities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  population: integer("population"),
  area: integer("area"), // en km²
  isStrategic: boolean("is_strategic").default(false),
  latitude: text("latitude"),
  longitude: text("longitude"),
});

export const insertMunicipalitySchema = createInsertSchema(municipalities).omit({
  id: true,
});

// Tipos para uso en el frontend
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type CITCenter = typeof citCenters.$inferSelect;
export type InsertCITCenter = z.infer<typeof insertCitCenterSchema>;

export type CITCenterTeamMember = typeof citCenterTeamMembers.$inferSelect;
export type InsertCITCenterTeamMember = z.infer<typeof insertCitCenterTeamMemberSchema>;

export type CITCenterAlliance = typeof citCenterAlliances.$inferSelect;
export type InsertCITCenterAlliance = z.infer<typeof insertCitCenterAllianceSchema>;

export type CITCenterWorkLine = typeof citCenterWorkLines.$inferSelect;
export type InsertCITCenterWorkLine = z.infer<typeof insertCitCenterWorkLineSchema>;

export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;

export type Stakeholder = typeof stakeholders.$inferSelect;
export type InsertStakeholder = z.infer<typeof insertStakeholderSchema>;

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type EventRegistration = typeof eventRegistrations.$inferSelect;
export type InsertEventRegistration = z.infer<typeof insertEventRegistrationSchema>;

export type Municipality = typeof municipalities.$inferSelect;
export type InsertMunicipality = z.infer<typeof insertMunicipalitySchema>;
