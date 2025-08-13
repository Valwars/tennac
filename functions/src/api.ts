import express from "express";
import cors from "cors";
import serverless from "serverless-http";
import dotenv from "dotenv";
import userRoutes from "./routes/usersRoutes.js";
import slotRoutes from "./routes/slotsRoutes.js";
import reportsRoutes from "./routes/reportsRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import groupsRoutes from "./routes/groupsRoutes.js";
import favoritesRoutes from "./routes/favoritesRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { connectToDatabase } from "./utils/db.js";
import mailsRoutes from "./routes/mailsRoutes.js";
import dynamicContentRoutes from "./routes/dynamicContentRoutes.js";
import path from "path";
dotenv.config();

const PORT = process.env.PORT || 8000;

const api = express();
api.use(
    cors({
        origin: "*",
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);


api.use(express.json());

// Middleware pour afficher toutes les requêtes
api.use((req, res, next) => {
    console.log(`📡 Requête reçue: ${req.method} ${req.url}`);
    if (Object.keys(req.body).length) {
        console.log("🔍 Body:", req.body);
    }
    next();
});

// Connexion à MongoDB au démarrage du serveur
connectToDatabase().catch(() => {
    console.error("❌ Database connection failed");
    process.exit(1); // Arrête le serveur en cas d'erreur critique
});


// Déclaration des routes
api.use("/api", userRoutes);
api.use("/api", slotRoutes);
api.use("/api", reportsRoutes);
api.use("/api", groupsRoutes);
api.use("/api", favoritesRoutes);
api.use("/api", adminRoutes);
api.use("/api", mailsRoutes);
api.use("/api", dynamicContentRoutes);
api.use("/api", fileRoutes);



api.use(express.static("client/build"));
api.use(express.static(__dirname + "/public"));

api.get("/*", (_, res) => {
    res.sendFile(path.join(__dirname + "/front/build/index.html"));
});

    const server = api.listen(PORT, () => {
    console.log("serveur en écoute...");
    console.log(PORT);
});


