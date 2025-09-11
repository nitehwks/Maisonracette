import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";
import csrf from "csrf";
import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import type { User } from "@shared/schema";

if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  
  // Environment-aware secure cookie configuration
  const isProduction = process.env.NODE_ENV === "production";
  
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction, // Only secure in production
      sameSite: isProduction ? "strict" : "lax", // Strict in production, lax in development
      maxAge: sessionTtl,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(
  claims: any,
) {
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());
  
  // Apply CSRF protection to state-changing routes (temporarily disabled for debugging)
  // app.use(csrfMiddleware);

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  // Get domains from environment and add localhost for development
  const domains = process.env.REPLIT_DOMAINS!.split(",");
  const isDevelopment = process.env.NODE_ENV === "development";
  
  // Add localhost for local development
  if (isDevelopment && !domains.includes("localhost")) {
    domains.push("localhost");
  }
  
  for (const domain of domains) {
    const isLocalhost = domain === "localhost";
    const protocol = isLocalhost ? "http" : "https";
    const port = isLocalhost ? ":5000" : "";
    
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `${protocol}://${domain}${port}/api/callback`,
      },
      verify,
    );
    passport.use(strategy);
  }

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID!,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
  
  // CSRF token endpoint for frontend
  app.get("/api/csrf-token", generateCsrfToken, (req, res) => {
    res.json({ csrfToken: (req as any).csrfToken });
  });
}

// Initialize CSRF protection
let csrfProtection: any;
try {
  csrfProtection = csrf();
} catch (error) {
  console.error("CSRF initialization failed:", error);
  // Fallback: disable CSRF in development
  csrfProtection = (req: any, res: any, next: any) => next();
}

// Enhanced authentication middleware that also loads user data
export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    // Load user data from database to get current role
    try {
      const userData = await storage.getUser(user.claims.sub);
      if (!userData) {
        return res.status(401).json({ message: "User not found" });
      }
      // Attach user data to request for role checking
      (req as any).userData = userData;
      return next();
    } catch (error) {
      console.error("Error loading user data:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    
    // Load user data after token refresh
    const userData = await storage.getUser(user.claims.sub);
    if (!userData) {
      return res.status(401).json({ message: "User not found" });
    }
    (req as any).userData = userData;
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};

// RBAC Middleware Functions
export const requireRole = (allowedRoles: string[]): RequestHandler => {
  return async (req, res, next) => {
    const userData = (req as any).userData as User;
    
    if (!userData) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    if (!allowedRoles.includes(userData.role)) {
      return res.status(403).json({ 
        message: "Insufficient permissions", 
        required: allowedRoles,
        current: userData.role 
      });
    }
    
    next();
  };
};

// Convenience middleware for specific roles
export const requireAdmin: RequestHandler = requireRole(["admin"]);
export const requireContentProvider: RequestHandler = requireRole(["content_provider", "admin"]);
export const requireUser: RequestHandler = requireRole(["user", "content_provider", "admin"]);

// CSRF Protection Middleware (temporarily simplified for debugging)
export const csrfMiddleware: RequestHandler = (req, res, next) => {
  // Temporarily bypass CSRF for debugging
  console.log(`CSRF middleware: ${req.method} ${req.path}`);
  next();
};

// Generate CSRF token for frontend
export const generateCsrfToken: RequestHandler = (req, res, next) => {
  if (!req.session) {
    return res.status(500).json({ message: "Session not available" });
  }
  
  const token = csrfProtection.create(req.session.secret || process.env.SESSION_SECRET!);
  (req as any).csrfToken = token;
  next();
};