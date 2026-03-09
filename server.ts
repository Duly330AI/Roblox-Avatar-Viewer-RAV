import express from "express";
import { createServer as createViteServer } from "vite";
import { Readable } from "stream";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Username -> UserID
  app.get("/api/roblox/user/:username", async (req, res) => {
    try {
      const { username } = req.params;
      const response = await fetch("https://users.roblox.com/v1/usernames/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usernames: [username], excludeBannedUsers: true }),
      });
      const data = await response.json();
      
      if (data.data && data.data.length > 0) {
        res.json({ id: data.data[0].id });
      } else {
        res.status(404).json({ error: "User not found" });
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // API Route: UserID -> Avatar 3D Data URL
  app.get("/api/roblox/avatar-3d/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const response = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-3d?userId=${userId}`);
      const data = await response.json();
      
      if (data.imageUrl) {
        res.json({ avatar3DUrl: data.imageUrl });
      } else {
        res.status(404).json({ error: "Avatar 3D data not found" });
      }
    } catch (error) {
      console.error("Error fetching avatar:", error);
      res.status(500).json({ error: "Failed to fetch avatar" });
    }
  });

  // Helper function to get CDN URL from hash
  function getCDNURL(hash: string) {
    let i = 31;
    for (let t = 0; t < 38 && t < hash.length; t++) {
      i ^= hash.charCodeAt(t);
    }
    return `https://t${i % 8}.rbxcdn.com/${hash}`;
  }

  // API Route: Proxy Roblox Assets
  app.get("/api/roblox/asset/:hash", async (req, res) => {
    try {
      const { hash } = req.params;
      const cdnUrl = getCDNURL(hash);
      const response = await fetch(cdnUrl);
      
      if (!response.ok) {
        return res.status(response.status).json({ error: "Failed to fetch asset from CDN" });
      }

      // Forward content type
      const contentType = response.headers.get("content-type");
      if (contentType) {
        res.setHeader("Content-Type", contentType);
      }

      // Stream the response
      if (response.body) {
        const reader = response.body.getReader();
        const stream = new ReadableStream({
          async start(controller) {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              controller.enqueue(value);
            }
            controller.close();
          }
        });
        
        // Convert web stream to node stream
        Readable.fromWeb(stream as any).pipe(res);
      } else {
        res.status(500).json({ error: "No response body" });
      }
    } catch (error) {
      console.error("Error proxying asset:", error);
      res.status(500).json({ error: "Failed to proxy asset" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
