import {Request, Response} from "express";


import {getSports} from "../utils/sports.js";
import {getRegisteredMails} from "../utils/users.js";
import {Land} from "../models/Land.js";
import Sports from "../models/Sports.js";


export const getAllSports = async (req: Request, res: Response): Promise<void> => {
    try {

        const sports = await getSports();

        res.status(201).json({ message: "User registered successfully", sports });
    } catch (error) {
        res.status(500).json({ message: "Error registering user", error: (error as Error).message });
    }
};

export const getAllRegisteredMails = async (req: Request, res: Response): Promise<void> => {
    try {

        const registeredMails = await getRegisteredMails();

        res.status(201).json({ message: "User registered successfully", registeredMails });
    } catch (error) {
        res.status(500).json({ message: "Error registering user", error: (error as Error).message });
    }
}

export const getLands = async (req: Request, res: Response): Promise<void> => {
    try {
        const { type } = req.params;
       const lands = await Land.find({sport : type});
       res.status(200).json( lands );
    } catch (error) {
        res.status(500).json({ message: "Error fetching lands", error: (error as Error).message });
    }
}