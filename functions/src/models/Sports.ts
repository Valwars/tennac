import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISport extends Document {
    name: string;
    ranks: string[];
    levels: string[];
    matchTypes: string[];
}


const SportSchema: Schema<ISport> = new Schema({
    name: { type: String, required: true, unique: true },
    ranks: { type: [String], required: true },
    levels: { type: [String], required: true },
    matchTypes: { type: [String], required: true }
}, { timestamps: true });

const SportModel: Model<ISport> = mongoose.model<ISport>('Sport', SportSchema);
export default SportModel;
