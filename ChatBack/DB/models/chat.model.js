import mongoose, { Schema, model } from 'mongoose';

const chatSchema = new Schema({
    POne: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    PTwo: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    messages: [
        {
            From: { type: Schema.Types.ObjectId, ref: 'User' ,required: true },
            To: { type: Schema.Types.ObjectId, ref: 'User', required: true },
            message: { type: String, required: true },

            timestamp: { type: Date, default: Date.now },
        },
    ],
});

 
export const chatModel = mongoose.model('Chat', chatSchema);

