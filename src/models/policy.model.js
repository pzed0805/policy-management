import mongoose from "mongoose";

const policySchema = new mongoose.Schema({
    policy_number: {
        type: String,
        required: true
    },
    policy_start_date: Date,
    policy_end_date: Date,
    policy_category_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "LOB"
    },
    company_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Carrier"
    },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
});

const Policy = mongoose.model("Policy", policySchema);

export default Policy;