const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const validator = require("validator");

const AuthSchema = new mongoose.Schema({
    name: {type: String, require: true},
    email: {
        type: String,
        unique: true,
        sparse: true,
        trim: true,
        lowercase: true,
        validate: [validator.isEmail, "Invalid email"]
    },
    phone: {type: String, require: true},
    passwordHash: { type: String },

    // OAuth profiles
    googleId: { type: String, index: true },

    // 2FA Auth
    twoFA: {
        enabled: { type: Boolean, default: false },
        secret: { type: String }, // base32
    },

    // Token version for refresh token invalidation
    tokenVersion: { type: Number, default: 0 },
});

// 🔑 Pre-save hook to hash password
AuthSchema.pre("save", async function (next) {
    if (!this.isModified("passwordHash")) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
        next();
    } catch (err) {
        next(err);
    }
});

// Method to compare entered password with hashed one
AuthSchema.methods.comparePass = async function (candidatePass) {
    return await bcrypt.compare(candidatePass, this.passwordHash);
};

const User = mongoose.model("users", AuthSchema);
module.exports = User;