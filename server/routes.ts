import type { Express } from "express";
import { Router } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import express from "express";
import path from "path";
import { registerPhishRoutes } from "./routes/phish-routes";
import { registerLastFmRoutes } from "./routes/lastfm-routes";
import { registerGoodreadsRoutes } from "./routes/goodreads-routes";
import { registerBooksRoutes } from "./routes/books-routes";
import { registerFeedbinRoutes } from "./routes/feedbin-routes";
import { registerGithubRoutes } from "./routes/github-routes";
import { registerMusicRoutes } from "./routes/music-routes";
import { registerAdminRoutes } from "./routes/admin-routes";
import { registerVizspotRoutes } from "./routes/vizspot-routes";
import { registerVizbotRoutes } from "./routes/vizbot-routes";
import { registerTinyradarRoutes } from "./routes/tinyradar-routes";
import { registerTinyfunRoutes } from "./routes/tinyfun-routes";
import { registerGlizzyRoutes } from "./routes/glizzy-routes";
import { registerVizbrainRoutes } from "./routes/vizbrain-routes";
import { registerShowzRoutes } from "./routes/showz-routes";
import { registerPhashboardRoutes } from "./routes/phashboard-routes";
import { registerBuildProgressRoutes } from "./routes/build-progress-routes";
import youtubeRoutes from "./routes/youtube-routes";
import contactRoutes from "./routes/contact-routes";
import yelpRoutes from "./routes/yelp";
import tableRoutes from "./routes/table";

// Builds that were renamed: old build-log URLs keep working (permanent redirect).
const RENAMED_BUILDS: Record<string, string> = { vizkeys: "vizmac" };

export function registerRoutes(app: Express): Server {
  const router = Router();

  app.get("/builds/:slug", (req, res, next) => {
    const to = RENAMED_BUILDS[req.params.slug];
    if (to) return res.redirect(301, `/builds/${to}`);
    next();
  });

  // Glizzy's flasher became the installer (2026-12-18): keep /glizzy/flash links and QR codes working.
  app.get("/glizzy/flash", (req, res) => {
    const q = req.originalUrl.indexOf("?");
    res.redirect(301, "/glizzy/install" + (q >= 0 ? req.originalUrl.slice(q) : ""));
  });

  // Health check endpoint for Digital Ocean
  router.get('/api/health', (req, res) => {
    res.status(200).json({ 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  // Set up authentication routes and middleware
  setupAuth(app);

  // Register all route modules
  registerPhishRoutes(router);
  registerLastFmRoutes(router);
  registerGoodreadsRoutes(router);
  registerBooksRoutes(router);
  registerFeedbinRoutes(router);
  registerGithubRoutes(router);
  registerMusicRoutes(router);
  registerAdminRoutes(router);
  registerVizspotRoutes(router);   // vizSpot LED board phone pairing
  registerVizbotRoutes(router);    // vizBot releases + firmware files (firmware/vizbot/)
  registerTinyradarRoutes(router); // tinyradar firmware for the radar's own page (CORS)
  registerTinyfunRoutes(router);   // tinyfun firmware for /tinyfun/update
  registerGlizzyRoutes(router);    // glizzy firmware for the web flasher (/glizzy/flash)
  registerVizbrainRoutes(router);  // vizbrain install links (/vb/<code>, by invitation)
  registerShowzRoutes(router);     // k-shows concert clips (Spaces, cached)
  registerPhashboardRoutes(router); // phashboard: phish.net + phish.in + phantasyfish, cached
  registerBuildProgressRoutes(router); // build guide progress: public read, admin write (/tinyfun/build)

  // Register YouTube routes
  router.use('/api/youtube', youtubeRoutes);

  // Register Yelp routes
  router.use('/api/yelp', yelpRoutes);

  // Register table routes
  router.use('/api/table', tableRoutes);

  // Register contact routes
  router.use('/', contactRoutes);

  // Serve static files from the cube directory
  router.use('/cube', express.static(path.join(process.cwd(), 'client', 'public', 'cube')));

  // Serve the cube index.html
  router.get('/cube', (req, res) => {
    res.sendFile(path.join(process.cwd(), 'client', 'public', 'cube', 'index.html'));
  });

  // 6x6x? LED cube render (one self-contained three.js page, from ~/projects/6x6x6/render).
  // Plain sendFile, no static dir: /ledcube stays a 200 instead of a 301 to /ledcube/.
  router.get('/ledcube', (req, res) => {
    res.sendFile(path.join(process.cwd(), 'client', 'public', 'ledcube', 'index.html'));
  });

  // Use the router
  app.use(router);

  const httpServer = createServer(app);
  return httpServer;
}

function formatSongUrl(songName: string): string {
  return `https://phish.net/song/${songName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}`;
}