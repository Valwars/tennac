import nodemailer from "nodemailer";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import handlebars from "handlebars";
import {ISlot, ISlotPopulated, Slot} from "../models/Slot.js";
import User, { IUser } from "../models/User.js";
import Sports from "../models/Sports.js";
import {ILand} from "../models/Land.js";
import dotenv from "dotenv";
dotenv.config();

const mail = process.env.MAIL || "orion.konopelski42@ethereal.email";
const mailPassword = process.env.MAIL_PASSWORD || "zmUcU1sMPECMJasTVm";
const jwtSecret = process.env.JWT_SECRET;
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5174";

export const smtpConfig = {
    host: "smtp.gmail.com",
    service: "gmail",
    port: 587,
    secure: true, // use SSL
    auth: {
        user: "zefefezf@gmail.com",
        pass: "zefzefezfze"
    }
};

/**
 * Génère le contenu HTML du mail à partir du template et des données fournies.
 *
 * @param data - Objet contenant title, header, message, buttonText et buttonLink
 * @returns {string} Le HTML final prêt à être envoyé
 */
const generateEmailHtml = (data: {
    title: string;
    header: string;
    message: string;
    buttonText?: string;
    buttonLink?: string;
}): string => {
    // Chemin vers le fichier template.html
    const templatePath = path.join(process.cwd(), "functions/templates", "template.html");
    const templateSource = fs.readFileSync(templatePath, "utf8");
    const template = handlebars.compile(templateSource);
    return template(data);
};

/**
 * Envoie un email de confirmation avec un lien unique.
 *
 * @param {string} email - L'email du destinataire
 * @param id - L'identifiant de l'utilisateur à inclure dans le token
 * @returns {Promise<{ verificationLink: string, info: any }>} - Retourne le lien de confirmation et les infos d'envoi du mail
 */
export const sendConfirmationMail = async (
    email: string,
    id: any
): Promise<{ verificationLink: string, info: any }> => {
    if (!email) {
        throw new Error("Email is required");
    }

    // Génération d'un token signé valable 7 jours
    const token: string = jwt.sign({ id: id }, jwtSecret as string, {
        expiresIn: "7d",
    });

    // Création du lien de validation
    const verificationLink = `${frontendUrl}/verify-email/${token}`;
    // Préparation des données à injecter dans le template
    const emailData = {
        title: "Confirmez votre email",
        header: "Confirmez votre adresse email",
        message:
            "Merci de vous être inscrit ! Cliquez sur le bouton ci-dessous pour activer votre compte :",
        buttonText: "Confirmer mon email",
        buttonLink: verificationLink,
    };

    const htmlContent = generateEmailHtml(emailData);

    const mailData = {
        from: mail,
        to: email,
        subject: "Confirmez votre email",
        html: htmlContent,
    };

    // Création du transporteur (ici avec Ethereal pour les tests)
    const transporter = nodemailer.createTransport(smtpConfig);

    try {
        const info = await transporter.sendMail(mailData);
        console.log("Email envoyé :", info.response);
        return { verificationLink, info };
    } catch (error) {
        console.error("Erreur lors de l'envoi du mail :", error);
        throw new Error("Error sending email");
    }
};
/**
 * Envoie un email de confirmation de création de créneau avec les détails suivants :
 * - Nom et prénom du créateur
 * - Liste des participants
 * - Date et heure du créneau
 * - Terrain et sport
 * - Un bouton pour accéder au créneau sur le frontend
 *
 * @param slot - Le créneau créé (de type ISlot)
 */
export const sendCreateSlotConfirmation = async (slot: ISlot) => {
    try {
        // On récupère le créneau en le peuplant :
        const populatedSlot = (await Slot.findById(slot._id)
            .populate("playerInitiator")
            .populate("playerSelection")
            .populate({ path: "land", populate: { path: "sport" } })) as unknown as ISlotPopulated;

        if (!populatedSlot) {
            throw new Error("Créneau non trouvé");
        }

        // Récupération des informations du créateur (populé en IUser)
        const creator = populatedSlot.playerInitiator as IUser;
        const creatorName = `${creator.firstName} ${creator.lastName}`;

        // Récupération et formatage des participants
        const participants = populatedSlot.playerSelection as IUser[];
        const participantsNames = participants.length > 0
            ? participants.map((user: IUser) => `${user.firstName} ${user.lastName}`).join(", ")
            : "Aucun";

        // Récupération des informations du terrain et du sport associé
        const land = populatedSlot.land as unknown as ILand;
        // Si le sport a été peuplé via populate, on peut directement l'utiliser
        const sport = (land.sport as any); // ou utilisez "as unknown as ISport" si vous avez défini ISport
        const sportDb = await Sports.findById(sport);

        // Formatage de la date et de l'heure
        const slotDate = new Date(populatedSlot.day).toLocaleDateString("fr-FR");
        const startHour = populatedSlot.startHour;
        const hour = Math.floor(startHour);
        const minutes = Math.round((startHour - hour) * 60);
        const slotTime = `${hour}:${minutes.toString().padStart(2, "0")}`;

        // Composition du message HTML
        const message = `
      Réservation créée par : ${creatorName} / 
      Date : ${slotDate} /
      Heure : ${slotTime} / 
      Terrain : ${land.name} - ${land.location} / 
      Sport : ${sportDb?.name} /
      Participants : ${participantsNames}
    `;

        // Préparation des données à injecter dans le template
        const emailData = {
            title: "Créneau Créé",
            header: "Votre créneau a bien été créé !",
            message: message,
            buttonText: "Voir le créneau",
            buttonLink: `${frontendUrl}/slot/${populatedSlot._id}`,
        };

        const htmlContent = generateEmailHtml(emailData);

        // Configuration des informations du mail
        const mailData = {
            from: mail,
            to: creator.email,
            subject: "Confirmation de création de créneau",
            html: htmlContent,
        };

        // Création du transporteur (ici avec Ethereal pour les tests)
        const transporter = nodemailer.createTransport(smtpConfig);

        // Envoi de l'email
        const info = await transporter.sendMail(mailData);
        console.log("Email envoyé :", info.response);
        return { info };
    } catch (e) {
        console.error("Erreur lors de l'envoi de l'email de création de créneau :", e);
        throw e;
    }
};

/**
 * Envoie un email d'annulation de réservation à chacun des utilisateurs du créneau.
 *
 * @param slot - Le créneau annulé (de type ISlot)
 */
export const sendCancelSlot = async (slot: ISlot) => {
    try {
        // Récupère le créneau avec les utilisateurs peuplés (initiateur et participants)
        const populatedSlot = await Slot.findById(slot._id)
            .populate("playerInitiator")
            .populate("playerSelection");

        if (!populatedSlot) {
            throw new Error("Créneau non trouvé");
        }

        // Regroupe l'initiateur et les participants dans un même tableau
        const users: any[] = [];
        if (populatedSlot.playerInitiator) {
            users.push(populatedSlot.playerInitiator);
        }
        if (populatedSlot.playerSelection && populatedSlot.playerSelection.length > 0) {
            users.push(...populatedSlot.playerSelection);
        }

        // Création du transporteur de mail (ici, configuration avec Ethereal pour les tests)
        const transporter = nodemailer.createTransport(smtpConfig);

        // Pour chaque utilisateur, prépare et envoie l'email d'annulation
        const sendMailPromises = users.map(async (user: any) => {
            const emailData = {
                title: "Réservation annulée",
                header: "Annulation de réservation",
                message: `Bonjour ${user.firstName}.
                  Nous vous informons que votre réservation a été annulée.`,
                buttonText: "Voir les créneaux disponibles",
                buttonLink: `${frontendUrl}/slots`,
            };

            const htmlContent = generateEmailHtml(emailData);

            const mailData = {
                from: mail,
                to: user.email,
                subject: "Annulation de réservation",
                html: htmlContent,
            };

            return transporter.sendMail(mailData);
        });

        const results = await Promise.all(sendMailPromises);
        console.log("Emails envoyés pour annulation de créneau :", results);
        return { results };
    } catch (e) {
        console.error("Erreur lors de l'envoi des emails d'annulation de créneau :", e);
        throw e;
    }
};

/**
 * Envoie un email à l'initiateur du créneau pour l'informer qu'un joueur a quitté la réservation.
 *
 * @param initiator - L'identifiant (ou l'email) de l'utilisateur initiateur du créneau
 * @param userLeave - L'identifiant de l'utilisateur qui a quitté le créneau
 */
export const sendUserLeavedSlot = async (initiator: string, userLeave: string) => {
    try {
        // Récupération de l'initiateur et de l'utilisateur qui a quitté depuis la base de données
        const initiatorUser = await User.findById(initiator);
        if (!initiatorUser) {
            throw new Error("Initiateur non trouvé");
        }
        const leaverUser = await User.findById(userLeave);
        if (!leaverUser) {
            throw new Error("Utilisateur quittant le créneau non trouvé");
        }

        // Composition du message à envoyer
        const message = `
      Bonjour ${initiatorUser.firstName}.
      Nous vous informons qu'un joueur nommé ${leaverUser.firstName} ${leaverUser.lastName} a quitté votre réservation.\n
      Vous pouvez consulter les détails de votre créneau depuis votre espace personnel.
    `;

        // Préparation des données à injecter dans le template
        const emailData = {
            title: "Mise à jour de votre réservation",
            header: "Un joueur a quitté votre réservation",
            message: message,
            buttonText: "Voir mon créneau",
            buttonLink: `${frontendUrl}/current`
        };

        const htmlContent = generateEmailHtml(emailData);

        // Configuration du mail
        const mailData = {
            from: mail,
            to: initiatorUser.email,
            subject: "Mise à jour : Un joueur a quitté votre réservation",
            html: htmlContent,
        };

        // Création du transporteur (ici avec Ethereal pour les tests)
        const transporter = nodemailer.createTransport(smtpConfig);

        // Envoi de l'email
        const info = await transporter.sendMail(mailData);
        console.log("Email envoyé :", info.response);
        return { info };
    } catch (e) {
        console.error("Erreur lors de l'envoi de l'email pour un joueur quittant le créneau :", e);
        throw e;
    }
};

/**
 * Envoie un email à un utilisateur pour l'informer qu'il a été retiré d'une réservation.
 *
 * @param userId - L'ID de l'utilisateur concerné.
 */
export const sendUserRemovedFromSlot = async (userId: string) => {
    try {
        const user = await User.findById(userId);
        if (!user) throw new Error("Utilisateur non trouvé");

        const emailData = {
            title: "Mise à jour de réservation",
            header: "Vous avez été retiré de la réservation",
            message: `Bonjour ${user.firstName}.
                Vous avez été retiré de la réservation.`,
            buttonText: "Voir mes réservations",
            buttonLink: `${frontendUrl}/mes-reservations`,
        };

        const htmlContent = generateEmailHtml(emailData);

        const mailData = {
            from: mail,
            to: user.email,
            subject: "Retrait de réservation",
            html: htmlContent,
        };

        const transporter = nodemailer.createTransport(smtpConfig);

        const info = await transporter.sendMail(mailData);
        console.log(`Email envoyé pour retrait à ${user.email}:`, info.response);
        return info;
    } catch (error) {
        console.error("Erreur lors de l'envoi de l'email de retrait :", error);
        throw error;
    }
};

/**
 * Envoie un email à un utilisateur pour l'informer qu'il a été ajouté à une réservation.
 *
 * @param userId - L'ID de l'utilisateur concerné.
 */
export const sendUserAddedToSlot = async (userId: string) => {
    try {
        const user = await User.findById(userId);
        if (!user) throw new Error("Utilisateur non trouvé");

        const emailData = {
            title: "Nouvelle réservation",
            header: "Vous avez été ajouté à une réservation",
            message: `Bonjour ${user.firstName}.
                Vous avez été ajouté à une réservation.`,
            buttonText: "Voir ma réservation",
            buttonLink: `${frontendUrl}/mes-reservations`,
        };

        const htmlContent = generateEmailHtml(emailData);

        const mailData = {
            from: mail,
            to: user.email,
            subject: "Ajout à une réservation",
            html: htmlContent,
        };

        const transporter = nodemailer.createTransport(smtpConfig);

        const info = await transporter.sendMail(mailData);
        console.log(`Email envoyé pour ajout à ${user.email}:`, info.response);
        return info;
    } catch (error) {
        console.error("Erreur lors de l'envoi de l'email d'ajout :", error);
        throw error;
    }
};
/**
 * Envoie un email à l'utilisateur pour l'informer que sa réservation a été annulée
 * car tous les joueurs se sont désistés.
 *
 * @param userId - L'identifiant de l'utilisateur concerné
 */
export const sendSlotHasNoMoreUsers = async (userId: string) => {
        try {
            // Récupération de l'utilisateur depuis la base de données
            const user = await User.findById(userId);
            if (!user) {
                throw new Error("Utilisateur non trouvé");
            }

            // Préparation des données pour le template de l'email
            const emailData = {
                title: "Réservation annulée",
                header: "Votre réservation a été annulée",
                message: `Bonjour ${user.firstName}.
                Nous vous informons que votre réservation a été annulée car tous les joueurs se sont désistés.\n
                Nous vous invitons à reprogrammer une nouvelle réservation si vous le souhaitez.`,
                buttonText: "Reprogrammer ma réservation",
                buttonLink: `${frontendUrl}/`
            };

            const htmlContent = generateEmailHtml(emailData);

            // Configuration du mail
            const mailData = {
                from: mail,
                to: user.email,
                subject: "Annulation de votre réservation",
                html: htmlContent,
            };

            // Création du transporteur (ici, configuration avec Ethereal pour les tests)
            const transporter = nodemailer.createTransport(smtpConfig);

            // Envoi de l'email
            const info = await transporter.sendMail(mailData);
            console.log("Email envoyé :", info.response);
            return { info };
        } catch (e) {
            console.error("Erreur lors de l'envoi de l'email d'annulation :", e);
            throw e;
        }
    };



export const sendJoinRequest = async(userId : string, slotId : string) => {
    try{
        // Récupération de l'utilisateur demandeur.
        const user = await User.findById(userId);
        if (!user) {
          throw new Error("Utilisateur non trouvé")

        }

        // Récupération du créneau et peuplement du créateur.
        const slot = await Slot.findById(slotId).populate("playerInitiator") as unknown as ISlotPopulated;
        if (!slot) {
            throw new Error("Créneau non trouvé")

        }

        // Récupération du créateur du créneau.
        const initiator = slot.playerInitiator ;
        if (!initiator) {
            throw new Error("Créateur du créneau non trouvé");

        }

        // Composition des données pour l'email.
        const emailData = {
            title: "Demande de rejoindre un créneau",
            header: "Nouvelle demande pour votre créneau",
            message: `Bonjour ${initiator.firstName}.
                L'utilisateur ${user.firstName} ${user.lastName} est intéressé pour rejoindre votre créneau.\n
                Vous pouvez consulter les détails du créneau via le lien ci-dessous.`,
            buttonText: "Voir le créneau",
            buttonLink: `${frontendUrl}/slot/${slot._id}`,
        };

        const htmlContent = generateEmailHtml(emailData);

        const mailData = {
            from: mail,
            to: initiator.email,
            subject: "Nouvelle demande de rejoindre votre créneau",
            html: htmlContent,
        };

        // Création du transporteur (ici configuré pour Ethereal en mode test).
        const transporter = nodemailer.createTransport(smtpConfig);

        // Envoi de l'email au créateur du créneau.
        const info = await transporter.sendMail(mailData);
        console.log("Email envoyé au créateur :", info.response);

    }catch (e){
        console.error("Erreur lors de l'envoi de l'email d'ajout :", e);
        throw e;
    }
}

export const sendResetRequest = async (token:string, userMail: string) => {
    try{
        const resetLink = `${frontendUrl}/reset-password?token=${token}`;

        const emailData = {
            title: "Réinitialisation de mot de passe",
            header: "Demande de réinitialisation de mot de passe",
            message: "Cliquez sur le bouton ci-dessous pour réinitialiser votre mot de passe.",
            buttonText: "Réinitialiser le mot de passe",
            buttonLink: resetLink,
        };

        const htmlContent = generateEmailHtml(emailData);
        const mailData = {
            from: mail,
            to: userMail,
            subject: "Réinitialisation de mot de passe",
            html: htmlContent,
        };

        const transporter = nodemailer.createTransport(smtpConfig);

        await transporter.sendMail(mailData);
    }catch (e)  {
        console.error("Erreur lors de l'envoi de l'email d'ajout :", e);
        throw e;
    }
}
