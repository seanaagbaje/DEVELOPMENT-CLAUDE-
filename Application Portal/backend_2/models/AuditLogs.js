// models/AuditLog.js
import mongoose from "mongoose";



const auditLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    userName: String,
    action: {
        type: String,
        enum: ["Draft", "In Review", "Accepted", "Rejected", "Waitlisted"],
    },
    applicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Application"
    },
    applicantName: String,
    timestamp: {
        type: Date,
        default: Date.now
    }
});



export default mongoose.model("AuditLog", auditLogSchema);