import mongoose from "mongoose";

const agentSchema = new mongoose.Schema({
    agent_name: {
        type: String,
        required: true,
        trim: true
    }
});

const Agent = mongoose.model("Agent", agentSchema);

export default Agent;