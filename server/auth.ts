import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User, User as SelectUser } from "@shared/schema";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  // Verificar si la contraseña está en formato hash.salt
  if (stored.includes(".")) {
    const [hashed, salt] = stored.split(".");
    const hashedBuf = Buffer.from(hashed, "hex");
    const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
    return timingSafeEqual(hashedBuf, suppliedBuf);
  } else {
    // Para datos de demo, permitir comparación directa (sólo en desarrollo)
    return supplied === stored;
  }
}

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "citgest_secret_key",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000, // 24 horas
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        } else {
          return done(null, user);
        }
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      console.log("Solicitud de registro recibida:", {
        body: req.body,
        headers: req.headers,
      });
      
      // Validación de datos entrantes
      if (!req.body.username || !req.body.password || !req.body.email || !req.body.fullName) {
        console.error("Datos de registro incompletos:", req.body);
        return res.status(400).json({ message: "Faltan campos obligatorios para el registro" });
      }
      
      // Verificar si el usuario ya existe
      const existingUser = await storage.getUserByUsername(req.body.username);
      if (existingUser) {
        console.log("Intento de registro con nombre de usuario existente:", req.body.username);
        return res.status(400).json({ message: "El nombre de usuario ya existe" });
      }

      // Verificar si el email ya existe
      const existingEmail = await storage.getUserByEmail(req.body.email);
      if (existingEmail) {
        console.log("Intento de registro con email existente:", req.body.email);
        return res.status(400).json({ message: "El correo electrónico ya está registrado" });
      }

      // Preparar datos del usuario
      const userData = {
        ...req.body,
        password: await hashPassword(req.body.password),
      };
      
      console.log("Creando nuevo usuario con datos:", {
        ...userData,
        password: "[REDACTADO]"
      });
      
      // Crear el usuario
      const user = await storage.createUser(userData);
      console.log("Usuario creado exitosamente:", {
        id: user.id,
        username: user.username
      });

      // Crear un nuevo objeto sin el campo de contraseña
      const { password, ...userWithoutPassword } = user;

      // Iniciar sesión automáticamente
      req.login(user, (err) => {
        if (err) {
          console.error("Error al iniciar sesión después del registro:", err);
          return next(err);
        }
        console.log("Inicio de sesión exitoso después del registro para:", user.username);
        res.status(201).json(userWithoutPassword);
      });
    } catch (error) {
      console.error("Error en el proceso de registro:", error);
      next(error);
    }
  });

  app.post("/api/login", (req, res, next) => {
    passport.authenticate("local", (err: Error | null, user: Express.User | false, info: any) => {
      if (err) return next(err);
      if (!user) {
        return res.status(401).json({ message: "Credenciales incorrectas" });
      }
      
      req.login(user, (err: Error | null) => {
        if (err) return next(err);
        
        // Eliminar el campo de contraseña para la respuesta y crear un nuevo objeto
        const { password, ...userWithoutPassword } = user as User;
        
        res.status(200).json(userWithoutPassword);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    // Crear un nuevo objeto sin la contraseña
    const { password, ...userWithoutPassword } = req.user as User;
    
    res.json(userWithoutPassword);
  });
}
