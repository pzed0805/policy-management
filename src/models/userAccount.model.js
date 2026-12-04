import mongoose from "mongoose";

const userAccountSchema = new mongoose.Schema({
    account_name: {
        type: String,
        required: true
    },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
});

const UserAccount = mongoose.model("UserAccount", userAccountSchema);

export default UserAccount;