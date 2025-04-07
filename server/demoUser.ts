import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users, citCenters } from "@shared/schema";
import { count, eq, sql } from "drizzle-orm";
import * as crypto from "crypto";

// Función para hashear la contraseña compatible con auth.ts
async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      // Usar el formato hash.salt que espera comparePasswords en auth.ts
      resolve(`${derivedKey.toString('hex')}.${salt}`);
    });
  });
}

// Función para insertar un usuario de prueba para CIT Teruel
export async function createTeruelUser() {
  // Configuración de la conexión a la base de datos
  const connectionString = process.env.DATABASE_URL || "";
  const client = postgres(connectionString);
  const db = drizzle(client);

  console.log("Verificando usuario para CIT Teruel...");

  try {
    // Buscar el ID del CIT Teruel
    const teruelCIT = await db.select()
      .from(citCenters)
      .where(eq(citCenters.name, "CIT Teruel"));
    
    if (teruelCIT.length === 0) {
      console.log("No se encontró el centro CIT Teruel en la base de datos.");
      return;
    }
    
    const teruelId = teruelCIT[0].id;
    
    // Verificar si ya existe un usuario con el nombre de usuario "teruel"
    const existingUser = await db.select()
      .from(users)
      .where(eq(users.username, "teruel"));
    
    // Si el usuario ya existe, actualizamos su contraseña
    if (existingUser.length > 0) {
      console.log("Actualizando usuario teruel existente...");
      const hashedPassword = await hashPassword("teruel2025");
      
      await db.update(users)
        .set({ 
          password: hashedPassword,
          updatedAt: new Date()
        })
        .where(eq(users.username, "teruel"));
      
      console.log("Contraseña de usuario teruel actualizada correctamente.");
      console.log("Credenciales actualizadas: usuario='teruel', contraseña='teruel2025'");
      return;
    }
    
    // Datos del nuevo usuario
    const hashedPassword = await hashPassword("teruel2025");
    
    const newUser = {
      username: "teruel",
      password: hashedPassword,
      fullName: "Coordinador CIT Teruel",
      email: "coordinacion@citteruel.org",
      role: "coordinator",
      citCenterId: teruelId,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Insertar el nuevo usuario
    const insertResult = await db.insert(users).values(newUser);
    console.log("Usuario para CIT Teruel creado correctamente:", insertResult);
    console.log("Credenciales: usuario='teruel', contraseña='teruel2025'");
  } catch (error) {
    console.error("Error al crear usuario para CIT Teruel:", error);
  } finally {
    // Cerrar la conexión
    await client.end();
  }
}