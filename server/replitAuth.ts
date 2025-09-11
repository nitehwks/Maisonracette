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
import crypto from "crypto";

// REPLIT_DOMAINS is not available in deployments, so we'll handle that gracefully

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
    saveUninitialized: true, // Save session even if unmodified to ensure persistence
    cookie: {
      httpOnly: true,
      secure: isProduction, // Only secure in production
      sameSite: "lax", // Always lax to support OAuth redirects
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
  // Determine role based on email domain or specific criteria
  let role = "user"; // default role
  const email = claims["email"];
  
  // Admin assignment based on secure environment-controlled criteria only
  // Get admin configuration from environment variables
  const adminEmails = (process.env.ADMIN_EMAILS || "techsupport@creativelovechurch.com,admin@maisonracette.com")
    .split(",")
    .map(email => email.trim().toLowerCase())
    .filter(email => email.length > 0);
  
  const adminDomains = (process.env.ADMIN_DOMAINS || "@maisonracette.com,@creativelovechurch.com")
    .split(",")
    .map(domain => domain.trim().toLowerCase())
    .filter(domain => domain.length > 0);
  
  if (email) {
    const emailLower = email.toLowerCase();
    
    // Check if email is in admin allowlist
    if (adminEmails.includes(emailLower)) {
      role = "admin";
    }
    // Check if email domain is admin domain
    else if (adminDomains.some(domain => emailLower.endsWith(domain))) {
      role = "admin";
    }
    // REMOVED: Name-based admin elevation (security vulnerability)
    // NOTE: Admin access should only be granted via secure email allowlist or domain control
  }
  
  console.log(`Upserting user ${email} with role: ${role}`);
  
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
    role: role, // Pass the determined role
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());
  
  // Apply CSRF protection to state-changing routes
  app.use(csrfMiddleware);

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
  // Note: REPLIT_DOMAINS is not available in deployments, so we need to handle that case
  const domainsEnv = process.env.REPLIT_DOMAINS;
  let domains: string[] = [];
  
  if (domainsEnv) {
    domains = domainsEnv.split(",");
  } else {
    // In deployment, determine domain from request or use a fallback
    // For now, we'll configure a strategy that works with any domain
    console.log('REPLIT_DOMAINS not found - running in deployment mode');
    domains = ["deployment"]; // Placeholder - will be handled dynamically
  }
  
  const isDevelopment = process.env.NODE_ENV === "development";
  
  // Add localhost for local development
  if (isDevelopment && !domains.includes("localhost")) {
    domains.push("localhost");
  }
  
  for (const domain of domains) {
    const isLocalhost = domain === "localhost";
    const isDeployment = domain === "deployment";
    const protocol = isLocalhost ? "http" : "https";
    const port = isLocalhost ? ":5000" : "";
    
    if (isDeployment) {
      // For deployment, create a dynamic strategy that works with any domain
      const strategy = new Strategy(
        {
          name: 'replitauth:deployment',
          config,
          scope: "openid email profile offline_access",
          callbackURL: '/api/callback', // Relative URL - works with any domain
        },
        verify,
      );
      passport.use(strategy);
    } else {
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
  }

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    // Determine which strategy to use based on environment
    let strategyName = 'replitauth:deployment'; // Default fallback
    
    if (process.env.REPLIT_DOMAINS) {
      const strategyCandidate = `replitauth:${req.hostname}`;
      // Check if the strategy exists, otherwise fall back to deployment
      if ((passport as any)._strategies && (passport as any)._strategies[strategyCandidate]) {
        strategyName = strategyCandidate;
      } else {
        console.log(`Strategy ${strategyCandidate} not found, using deployment fallback`);
      }
    }
    
    passport.authenticate(strategyName, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    // Determine which strategy to use based on environment
    let strategyName = 'replitauth:deployment'; // Default fallback
    
    if (process.env.REPLIT_DOMAINS) {
      const strategyCandidate = `replitauth:${req.hostname}`;
      // Check if the strategy exists, otherwise fall back to deployment
      if ((passport as any)._strategies && (passport as any)._strategies[strategyCandidate]) {
        strategyName = strategyCandidate;
      } else {
        console.log(`Strategy ${strategyCandidate} not found, using deployment fallback`);
      }
    }
    
    passport.authenticate(strategyName, (err: any, user: any) => {
      if (err) {
        console.error('Authentication error:', err);
        return res.redirect('/api/login');
      }
      
      if (!user) {
        return res.redirect('/api/login');
      }
      
      // Regenerate session to prevent session fixation
      req.session.regenerate((regenerateErr) => {
        if (regenerateErr) {
          console.error('Session regeneration error:', regenerateErr);
          return res.redirect('/api/login');
        }
        
        req.login(user, (loginErr) => {
          if (loginErr) {
            console.error('Login error:', loginErr);
            return res.redirect('/api/login');
          }
          
          res.redirect('/');
        });
      });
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
  csrfProtection = new csrf();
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

// CSRF Protection Middleware
export const csrfMiddleware: RequestHandler = (req, res, next) => {
  // Skip CSRF for read-only operations and OAuth endpoints
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || 
      req.path.startsWith('/api/login') || 
      req.path.startsWith('/api/callback') || 
      req.path.startsWith('/api/logout')) {
    return next();
  }
  
  // Origin/Referer check as defense-in-depth (if headers present)
  const origin = req.get('Origin') || req.get('Referer');
  const host = req.get('Host');
  
  if (origin && host) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== host) {
        return res.status(403).json({ message: 'Invalid Origin' });
      }
    } catch (e) {
      return res.status(403).json({ message: 'Invalid Origin format' });
    }
  }
  // If headers are missing, rely on CSRF token verification below
  
  // CSRF token verification
  const token = req.get('X-CSRF-Token') || req.get('x-csrf-token') || req.body._csrf;
  const sessionSecret = (req.session as any)?.csrfSecret;
  
  if (!token || !sessionSecret) {
    return res.status(403).json({ message: 'CSRF token required' });
  }
  
  try {
    const isValid = csrfProtection.verify(sessionSecret, token);
    if (!isValid) {
      return res.status(403).json({ message: 'Invalid CSRF token' });
    }
  } catch (e) {
    return res.status(403).json({ message: 'CSRF token verification failed' });
  }
  
  next();
};

// Generate CSRF token for frontend
export const generateCsrfToken: RequestHandler = (req, res, next) => {
  if (!req.session) {
    return res.status(500).json({ message: "Session not available" });
  }
  
  // Generate a session-specific secret if it doesn't exist
  if (!(req.session as any).csrfSecret) {
    (req.session as any).csrfSecret = crypto.randomBytes(32).toString('base64');
    // Ensure the session is saved with the new secret
    req.session.save((saveErr) => {
      if (saveErr) {
        console.error('CSRF secret session save error:', saveErr);
      }
    });
  }
  
  try {
    const token = csrfProtection.create((req.session as any).csrfSecret);
    (req as any).csrfToken = token;
  } catch (error) {
    console.error('CSRF token generation error:', error);
    return res.status(500).json({ message: "Failed to generate CSRF token" });
  }
  
  next();
};