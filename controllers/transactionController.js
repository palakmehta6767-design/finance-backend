import Transaction from '../models/transactionModel.js';
import { AppError, asyncHandler  } from '../middleware/errorMiddleware.js';
import { ROLES  } from '../config/roles.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const scopedFilter = (req, extra = {}) => {
  if (req.user.role === ROLES.ADMIN) {
    return { ...extra };
  }
  return { userId: req.user.id, ...extra };
};

export const create = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    userId: req.user.id
  };

  if (!payload.date) {
    payload.date = new Date();
  }

  const data = await Transaction.create(payload);
  res.status(201).json(data);
});

export const getAll = asyncHandler(async (req, res) => {
  const { type, category, page = 1, limit = 10, userId, q, meta = false } = req.query;

  const filter = scopedFilter(req, { isDeleted: false });

  if (req.user.role === ROLES.ADMIN && userId) {
    filter.userId = userId;
  }

  if (type) filter.type = type;
  if (category) filter.category = category;
  if (q) {
    const safePattern = escapeRegex(q);
    filter.$or = [
      { category: { $regex: safePattern, $options: "i" } },
      { note: { $regex: safePattern, $options: "i" } }
    ];
  }

  const skip = (page - 1) * limit;

  const data = await Transaction.find(filter)
    .limit(limit)
    .skip(skip)
    .sort({ date: -1 });

  if (!meta) {
    return res.json(data);
  }

  const total = await Transaction.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return res.json({
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  });
});

export const update = asyncHandler(async (req, res) => {
  const filter = scopedFilter(req, {
    _id: req.params.id,
    isDeleted: false
  });

  const updated = await Transaction.findOneAndUpdate(filter, req.body, {
    returnDocument: "after",
    runValidators: true
  });

  if (!updated) {
    const existing = await Transaction.findById(req.params.id).select("_id userId isDeleted");

    if (!existing) {
      throw new AppError(404, "Transaction not found");
    }

    if (existing.isDeleted) {
      throw new AppError(400, "Cannot update a deleted transaction");
    }

    throw new AppError(403, "Not allowed to update this transaction");
  }

  res.json(updated);
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const filter = scopedFilter(req, {
    _id: req.params.id,
    isDeleted: false
  });

  const deleted = await Transaction.findOneAndUpdate(
    filter,
    { isDeleted: true },
    { returnDocument: "after", runValidators: true }
  );

  if (!deleted) {
    const existing = await Transaction.findById(req.params.id).select("_id userId isDeleted");

    if (!existing) {
      throw new AppError(404, "Transaction not found");
    }

    if (existing.isDeleted) {
      throw new AppError(400, "Transaction already deleted");
    }

    throw new AppError(403, "Not allowed to delete this transaction");
  }

  res.json({ msg: "Deleted" });
});

export { deleteTransaction as delete };

export default {
  create,
  getAll,
  update,
  delete: deleteTransaction
};
