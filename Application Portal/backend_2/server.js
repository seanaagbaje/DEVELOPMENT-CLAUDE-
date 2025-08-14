// server.js - Cookie Consent System + centralized CSRF (no local csurf)
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import apiRoutes from "./routes/index.js";
import consentRoutes from "./routes/consentRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import { createSuperAdmin, createFormStructure } from "./seed.js";
import { createOptimalIndexes, checkIndexHealth } from "./config/dbIndexes.js";
import { startCleanupSchedule } from "./services/cleanupService.js";
import csrfProtection from "./middleware/csrfMiddleware.js"; // <-- centralized

dotenv.config();

const app = express();
app.set("trust proxy", 1);

// Boot
(async () => {
  try {
    await connectDB();
    console.log("📦 Database connected successfully");
    await createSuperAdmin();
    await createFormStructure();
    await createOptimalIndexes();
    await checkIndexHealth();
  } catch (err) {
    console.error("❌ Server initialization failed:", err);
    process.exit(1);
  }
})();

// CORS
app.use(
  cors({
    origin(origin, cb) {
      const allowed = [
        process.env.CLIENT_URL,
        "https://applicationportal-nzga.onrender.com",
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:8080",
      ];
      if (!origin) return cb(null, true);
      if (allowed.includes(origin)) return cb(null, true);
      console.warn(`CORS blocked origin: ${origin}`);
      cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-CSRF-Token",
      "X-XSRF-Token",
    ],
    exposedHeaders: ["X-CSRF-Token"],
    maxAge: 86400,
  })
);

// Parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET || process.env.JWT_SECRET));

// CSRF token endpoint (sets _csrf; SameSite=None in prod)
app.get("/api/auth/csrf-token", csrfProtection, (req, res) => {
  res.json({ success: true, csrfToken: req.csrfToken() });
});

// Routes
app.use("/api", apiRoutes); // mounts /auth, /users, /applications, /admin, /consent
// OPTIONAL: If you keep this duplicate mount, it’s fine, but not needed:
// app.use("/api/consent", consentRoutes);

app.get("/", (_req, res) => res.send("API is running..."));

// Errors
app.use(notFound);
app.use(errorHandler);

// Schedulers
startCleanupSchedule();

// Start
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🍪 Cookie consent system enabled`);
  console.log(`🔒 CSRF protection active`);
});
export default app;
