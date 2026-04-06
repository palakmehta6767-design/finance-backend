import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "userId is required"]
  },
  amount: {
    type: Number,
    required: [true, "Amount is required"],
    min: [0.01, "Amount must be greater than 0"]
  },
  type: {
    type: String,
    enum: ["income", "expense"],
    required: [true, "Type is required"]
  },
  category: {
    type: String,
    required: [true, "Category is required"],
    trim: true,
    maxlength: [100, "Category must be at most 100 characters long"]
  },
  date: {
    type: Date,
    default: Date.now
  },
  note: {
    type: String,
    trim: true,
    maxlength: [500, "Note must be at most 500 characters long"],
    default: ""
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

transactionSchema.index({ userId: 1, isDeleted: 1, date: -1 });
transactionSchema.index({ category: "text", note: "text" });

const Transaction = mongoose.models.Transaction || mongoose.model("Transaction", transactionSchema);

export default Transaction;
