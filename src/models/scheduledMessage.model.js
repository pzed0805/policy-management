import mongoose from "mongoose";

const scheduledMessageSchema = new mongoose.Schema({
    message: {
        type: String,
        required: true
    },
    scheduled_at: {
        type: Date,
        required: true
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

const ScheduledMessage = mongoose.model(
    "ScheduledMessage",
    scheduledMessageSchema
);

export default ScheduledMessage;