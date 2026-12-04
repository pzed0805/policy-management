import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    firstname: String,
    dob: Date,
    address: String,
    phone_number: String,
    state: String,
    zip_code: String,
    email: String,
    gender: String,
    userType: String
});

const User = mongoose.model("User", userSchema);

export default User;