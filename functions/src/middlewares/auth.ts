import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

/**
 * Middleware d'authentification JWT
 */
export function auth(req: Request, res: Response, next: NextFunction): void {
	try {
		let token: string | undefined;
		const JWT_SECRET: string = process.env.JWT_SECRET ?? "";

		// Récupérer le token depuis les headers de la requête
		const authHeader: string | undefined = req.headers.authorization;
		if (authHeader && authHeader.startsWith("Bearer ")) {
			token = authHeader.split(" ")[1];
		}

		if (!token) {
			res.status(401).json({ message: "Token introuvable" });
			return;
		}

		// Vérifier et décoder le token
		const decodedToken: string | JwtPayload = jwt.verify(token, JWT_SECRET);

		// Vérification et assignation de l'ID utilisateur
		if (typeof decodedToken === "string" || !decodedToken.id) {
			res.status(401).json({ message: "Token invalide" });
			return;
		}

		req.body.userId = decodedToken.id;

		next();
	} catch (error) {
		console.log(error);
		res.status(401).json({ message: "Unauthorized", error: (error as Error).message });
	}
}

export function adminAuth(req: Request, res: Response, next: NextFunction): void {
	try {
		let token: string | undefined;
		const JWT_SECRET: string = process.env.JWT_SECRET ?? "";

		// Récupérer le token depuis les headers de la requête
		const authHeader: string | undefined = req.headers.authorization;
		if (authHeader && authHeader.startsWith("Bearer ")) {
			token = authHeader.split(" ")[1];
		}

		if (!token) {
			res.status(401).json({ message: "Token introuvable" });
			return;
		}

		// Vérifier et décoder le token
		const decodedToken: JwtPayload = jwt.verify(token, JWT_SECRET) as JwtPayload;

		if (!decodedToken.id) {
			res.status(401).json({ message: "Token invalide" });
			return;
		}

		if (!decodedToken.isAdmin) {
			res.status(403).json({ message: "Accès refusé, administrateur requis" });
			return;
		}
		// Vérification et assignation de l'ID utilisateur


		req.body.userId = decodedToken.id;

		next();
	} catch (error) {
		console.log(error);
		res.status(401).json({ message: "Unauthorized", error: (error as Error).message });
	}
}