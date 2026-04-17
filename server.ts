import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock Data
  let messages = [
    { id: "1", phoneNumber: "+1234567890", message: "Hello from SMS Gateway!", status: "delivered", createdAt: new Date().toISOString() },
    { id: "2", phoneNumber: "+0987654321", message: "Important notification: Your package is arriving soon.", status: "sent", createdAt: new Date().toISOString() },
    { id: "3", phoneNumber: "+1122334455", message: "Verification code: 8842", status: "failed", createdAt: new Date().toISOString() },
  ];

  let devices = [
    { id: "dev_1", name: "Pixel 7 Pro", status: "online", battery: 85, lastSeen: new Date().toISOString() },
    { id: "dev_2", name: "Samsung S22", status: "offline", battery: 12, lastSeen: new Date(Date.now() - 3600000).toISOString() },
  ];

  // API Routes
  app.get("/api/stats", (req, res) => {
    res.json({
      totalSent: messages.length,
      delivered: messages.filter(m => m.status === 'delivered').length,
      failed: messages.filter(m => m.status === 'failed').length,
      activeDevices: devices.filter(d => d.status === 'online').length
    });
  });

  app.get("/api/messages", (req, res) => {
    res.json(messages);
  });

  app.post("/api/messages", (req, res) => {
    const { phoneNumber, message } = req.body;
    const newMessage = {
      id: Math.random().toString(36).substr(2, 9),
      phoneNumber,
      message,
      status: "pending",
      createdAt: new Date().toISOString()
    };
    messages.unshift(newMessage);
    
    // Simulate sending
    setTimeout(() => {
        const msg = messages.find(m => m.id === newMessage.id);
        if (msg) msg.status = Math.random() > 0.1 ? "delivered" : "failed";
    }, 2000);

    res.status(201).json(newMessage);
  });

  app.get("/api/devices", (req, res) => {
    res.json(devices);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
