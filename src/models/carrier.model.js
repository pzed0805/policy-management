import mongoose from "mongoose";

const carrierSchema = new mongoose.Schema({
    company_name: {
        type: String,
        required: true
    }
});

const Carrier = mongoose.model("Carrier", carrierSchema);

export default Carrier;