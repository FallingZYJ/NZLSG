import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";

import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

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
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET || "your-secret-key",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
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
  return await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
    subscription: "free", // Default to free subscription
    subscriptionExpiryDate: calculateTrialEndDate(), // 20-day free trial
  });
}

// Calculate the end date of the 20-day free trial
function calculateTrialEndDate(): Date {
  const trialEndDate = new Date();
  trialEndDate.setDate(trialEndDate.getDate() + 20);
  return trialEndDate;
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    const dbUser = await upsertUser(tokens.claims());
    Object.assign(user, { dbUser });
    verified(null, user);
  };

  for (const domain of process.env
    .REPLIT_DOMAINS!.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`,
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

  // Subscription endpoint for updating subscription type
  app.post("/api/update-subscription", isAuthenticated, async (req, res) => {
    try {
      const { subscriptionType } = req.body;
      const userId = req.user?.claims?.sub;
      
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }

      // Get current user to check status
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Special handling for admin users - they can't change their subscription
      if (user.isAdmin) {
        return res.status(400).json({ 
          message: "Admin users already have access to all features" 
        });
      }

      if (!["monthly", "annual", "student", "free"].includes(subscriptionType)) {
        return res.status(400).json({ message: "Invalid subscription type" });
      }

      // Calculate expiration date based on subscription type
      let expiresAt = new Date();
      switch (subscriptionType) {
        case "monthly":
          expiresAt.setMonth(expiresAt.getMonth() + 1);
          break;
        case "annual":
          expiresAt.setFullYear(expiresAt.getFullYear() + 1);
          break;
        case "student":
          // For student accounts, verify student status before allowing the discount
          if (subscriptionType === "student" && !user.studentVerified) {
            return res.status(400).json({ 
              message: "Student status must be verified before selecting this plan" 
            });
          }
          expiresAt.setMonth(expiresAt.getMonth() + 1);
          break;
        case "free":
          // Free trial is always 20 days
          expiresAt.setDate(expiresAt.getDate() + 20);
          break;
      }

      const updatedUser = await storage.updateUserSubscription(userId, {
        subscriptionType,
        subscriptionExpiresAt: expiresAt
      });

      res.json({ success: true, user: updatedUser });
    } catch (error) {
      console.error("Error updating subscription:", error);
      res.status(500).json({ message: "Failed to update subscription" });
    }
  });
  
  // Student verification endpoint
  app.post("/api/verify-student", isAuthenticated, async (req, res) => {
    try {
      const { studentId, school } = req.body;
      const userId = req.user?.claims?.sub;
      
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      
      if (!studentId || !school) {
        return res.status(400).json({ 
          message: "Student ID and school name are required" 
        });
      }
      
      // In a production app, we would implement a real verification process here
      // For now, we'll just mark the user as a verified student
      await storage.updateStudentStatus(userId, {
        isStudent: true,
        studentId,
        school,
        studentVerified: true
      });
      
      res.json({ 
        success: true, 
        message: "Student status verified. You now qualify for a 15% discount!" 
      });
    } catch (error) {
      console.error("Error verifying student status:", error);
      res.status(500).json({ message: "Failed to verify student status" });
    }
  });
  
  // Admin only - Grant admin status to users
  app.post("/api/grant-admin", isAuthenticated, async (req, res) => {
    try {
      const { targetUserId } = req.body;
      const adminUserId = req.user?.claims?.sub;
      
      if (!adminUserId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      
      // Check if requesting user is an admin
      const adminUser = await storage.getUser(adminUserId);
      if (!adminUser?.isAdmin) {
        return res.status(403).json({ message: "Only admins can perform this action" });
      }
      
      if (!targetUserId) {
        return res.status(400).json({ message: "Target user ID is required" });
      }
      
      // Grant admin status
      await storage.updateAdminStatus(targetUserId, true);
      
      res.json({ 
        success: true, 
        message: "Admin status granted successfully" 
      });
    } catch (error) {
      console.error("Error granting admin status:", error);
      res.status(500).json({ message: "Failed to grant admin status" });
    }
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    return res.redirect("/api/login");
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    return res.redirect("/api/login");
  }
};

// Middleware to check if user has active subscription
export const hasActiveSubscription: RequestHandler = async (req, res, next) => {
  const user = req.user as any;
  
  if (!req.isAuthenticated() || !user.dbUser) {
    return res.status(401).json({ message: "Please log in to access this feature" });
  }

  const dbUser = await storage.getUser(user.claims.sub);
  
  if (!dbUser) {
    return res.status(401).json({ message: "User not found" });
  }

  // Check if subscription is active (not expired)
  const now = new Date();
  const expiresAt = dbUser.subscriptionExpiryDate ? new Date(dbUser.subscriptionExpiryDate) : null;
  
  if (!expiresAt || expiresAt < now) {
    return res.status(403).json({ 
      message: "Your subscription has expired. Please update your subscription to access this feature.",
      subscriptionRequired: true
    });
  }

  // User has active subscription, continue
  next();
};