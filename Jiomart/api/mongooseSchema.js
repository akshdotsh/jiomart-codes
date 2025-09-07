import mongoose from "mongoose";

const codeSchema = new mongoose.Schema({
    value: Number,
    status: String,
    code: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const CodeModel = mongoose.model('CodeModel', codeSchema);

export default CodeModel;