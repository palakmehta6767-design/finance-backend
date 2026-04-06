const mongoose = require("mongoose");
const { ROLES } = require("../config/roles");
const { AppError } = require("./errorMiddleware");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TRANSACTION_TYPES = ["income", "expense"];
const USER_STATUS = ["active", "inactive"];

const collectError = (errors, field, message) => {
  errors.push({ field, message });
};

const failIfErrors = (errors, next) => {
  if (errors.length > 0) {
    return next(new AppError(400, "Validation failed", errors));
  }
};

const ensureBodyObject = (req, errors) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    collectError(errors, "body", "Request body must be a JSON object");
    return false;
  }
  return true;
};

const rejectUnexpectedFields = (body, allowedFields, errors) => {
  const extraFields = Object.keys(body).filter((key) => !allowedFields.includes(key));
  if (extraFields.length > 0) {
    collectError(errors, "body", `Unexpected fields: ${extraFields.join(", ")}`);
  }
};

const parseDateField = (value, fieldName, errors) => {
  if (value === undefined) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    collectError(errors, fieldName, "Must be a valid date");
    return undefined;
  }
  return parsed;
};

const parsePositiveNumber = (value, fieldName, errors) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    collectError(errors, fieldName, "Must be a positive number");
    return undefined;
  }
  return num;
};

const parseOptionalString = (value, fieldName, maxLength, errors) => {
  if (value === undefined) return undefined;
  if (typeof value !== "string") {
    collectError(errors, fieldName, "Must be a string");
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    collectError(errors, fieldName, "Cannot be empty");
    return undefined;
  }
  if (trimmed.length > maxLength) {
    collectError(errors, fieldName, `Must be at most ${maxLength} characters`);
    return undefined;
  }
  return trimmed;
};

const validateSignup = (req, res, next) => {
  const errors = [];
  if (!ensureBodyObject(req, errors)) return failIfErrors(errors, next);

  rejectUnexpectedFields(req.body, ["name", "email", "password", "role"], errors);

  let name;
  let emailRaw;
  let password;

  if (req.body.name === undefined) {
    collectError(errors, "name", "Name is required");
  } else {
    name = parseOptionalString(req.body.name, "name", 100, errors);
  }

  if (req.body.email === undefined) {
    collectError(errors, "email", "Email is required");
  } else {
    emailRaw = parseOptionalString(req.body.email, "email", 254, errors);
  }

  if (req.body.password === undefined) {
    collectError(errors, "password", "Password is required");
  } else {
    password = parseOptionalString(req.body.password, "password", 200, errors);
  }

  const role = req.body.role;

  const email = emailRaw ? emailRaw.toLowerCase() : undefined;
  if (email && !EMAIL_REGEX.test(email)) {
    collectError(errors, "email", "Invalid email format");
  }

  if (password && password.length < 6) {
    collectError(errors, "password", "Password must be at least 6 characters");
  }

  if (role !== undefined && !Object.values(ROLES).includes(role)) {
    collectError(errors, "role", `Role must be one of: ${Object.values(ROLES).join(", ")}`);
  }

  if (errors.length > 0) return failIfErrors(errors, next);

  req.body = { name, email, password, ...(role !== undefined ? { role } : {}) };
  return next();
};

const validateLogin = (req, res, next) => {
  const errors = [];
  if (!ensureBodyObject(req, errors)) return failIfErrors(errors, next);

  rejectUnexpectedFields(req.body, ["email", "password"], errors);

  let emailRaw;
  let password;

  if (req.body.email === undefined) {
    collectError(errors, "email", "Email is required");
  } else {
    emailRaw = parseOptionalString(req.body.email, "email", 254, errors);
  }

  if (req.body.password === undefined) {
    collectError(errors, "password", "Password is required");
  } else {
    password = parseOptionalString(req.body.password, "password", 200, errors);
  }

  const email = emailRaw ? emailRaw.toLowerCase() : undefined;
  if (email && !EMAIL_REGEX.test(email)) {
    collectError(errors, "email", "Invalid email format");
  }

  if (errors.length > 0) return failIfErrors(errors, next);

  req.body = { email, password };
  return next();
};

const validateTransactionCreate = (req, res, next) => {
  const errors = [];
  if (!ensureBodyObject(req, errors)) return failIfErrors(errors, next);

  rejectUnexpectedFields(req.body, ["amount", "type", "category", "date", "note"], errors);

  let amount;
  let category;
  const type = req.body.type;

  if (req.body.amount === undefined) {
    collectError(errors, "amount", "Amount is required");
  } else {
    amount = parsePositiveNumber(req.body.amount, "amount", errors);
  }

  if (type === undefined) {
    collectError(errors, "type", "Type is required");
  } else if (!TRANSACTION_TYPES.includes(type)) {
    collectError(errors, "type", `Type must be one of: ${TRANSACTION_TYPES.join(", ")}`);
  }

  if (req.body.category === undefined) {
    collectError(errors, "category", "Category is required");
  } else {
    category = parseOptionalString(req.body.category, "category", 100, errors);
  }

  const date = parseDateField(req.body.date, "date", errors);
  let note;
  if (req.body.note !== undefined) {
    if (req.body.note === null || req.body.note === "") {
      note = "";
    } else {
      note = parseOptionalString(req.body.note, "note", 500, errors);
    }
  }

  if (errors.length > 0) return failIfErrors(errors, next);

  req.body = {
    amount,
    type,
    category,
    ...(date ? { date } : {}),
    ...(note !== undefined ? { note } : {})
  };
  return next();
};

const validateTransactionUpdate = (req, res, next) => {
  const errors = [];
  if (!ensureBodyObject(req, errors)) return failIfErrors(errors, next);

  rejectUnexpectedFields(req.body, ["amount", "type", "category", "date", "note"], errors);

  const hasAnyField = ["amount", "type", "category", "date", "note"].some(
    (field) => req.body[field] !== undefined
  );

  if (!hasAnyField) {
    collectError(
      errors,
      "body",
      "At least one updatable field is required: amount, type, category, date, note"
    );
  }

  const payload = {};

  if (req.body.amount !== undefined) {
    const amount = parsePositiveNumber(req.body.amount, "amount", errors);
    if (amount !== undefined) payload.amount = amount;
  }

  if (req.body.type !== undefined) {
    if (!TRANSACTION_TYPES.includes(req.body.type)) {
      collectError(errors, "type", `Type must be one of: ${TRANSACTION_TYPES.join(", ")}`);
    } else {
      payload.type = req.body.type;
    }
  }

  if (req.body.category !== undefined) {
    const category = parseOptionalString(req.body.category, "category", 100, errors);
    if (category !== undefined) payload.category = category;
  }

  if (req.body.date !== undefined) {
    const date = parseDateField(req.body.date, "date", errors);
    if (date !== undefined) payload.date = date;
  }

  if (req.body.note !== undefined) {
    if (req.body.note === null || req.body.note === "") {
      payload.note = "";
    } else {
      const note = parseOptionalString(req.body.note, "note", 500, errors);
      if (note !== undefined) payload.note = note;
    }
  }

  if (errors.length > 0) return failIfErrors(errors, next);

  req.body = payload;
  return next();
};

const validateTransactionQuery = (req, res, next) => {
  const errors = [];
  const allowedQueryKeys = ["page", "limit", "type", "category", "userId", "q", "meta"];
  const unexpectedQueryKeys = Object.keys(req.query || {}).filter(
    (key) => !allowedQueryKeys.includes(key)
  );

  if (unexpectedQueryKeys.length > 0) {
    collectError(errors, "query", `Unexpected query params: ${unexpectedQueryKeys.join(", ")}`);
  }

  const pageRaw = req.query.page;
  const limitRaw = req.query.limit;
  const type = req.query.type;
  const categoryRaw = req.query.category;
  const userId = req.query.userId;
  const qRaw = req.query.q;
  const metaRaw = req.query.meta;

  let page = 1;
  let limit = 10;
  let meta = false;

  if (pageRaw !== undefined) {
    page = Number(pageRaw);
    if (!Number.isInteger(page) || page < 1) {
      collectError(errors, "page", "Must be an integer greater than 0");
    }
  }

  if (limitRaw !== undefined) {
    limit = Number(limitRaw);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      collectError(errors, "limit", "Must be an integer between 1 and 100");
    }
  }

  if (type !== undefined && !TRANSACTION_TYPES.includes(type)) {
    collectError(errors, "type", `Type must be one of: ${TRANSACTION_TYPES.join(", ")}`);
  }

  let category;
  if (categoryRaw !== undefined) {
    category = parseOptionalString(categoryRaw, "category", 100, errors);
  }

  let q;
  if (qRaw !== undefined) {
    q = parseOptionalString(qRaw, "q", 100, errors);
  }

  if (metaRaw !== undefined) {
    const normalizedMeta = String(metaRaw).toLowerCase();
    if (["true", "1"].includes(normalizedMeta)) {
      meta = true;
    } else if (["false", "0"].includes(normalizedMeta)) {
      meta = false;
    } else {
      collectError(errors, "meta", "Must be true/false or 1/0");
    }
  }

  if (userId !== undefined && !mongoose.isValidObjectId(userId)) {
    collectError(errors, "userId", "Must be a valid Mongo ObjectId");
  }

  if (errors.length > 0) return failIfErrors(errors, next);

  req.query = {
    ...req.query,
    page,
    limit,
    ...(type !== undefined ? { type } : {}),
    ...(category !== undefined ? { category } : {}),
    ...(userId !== undefined ? { userId } : {}),
    ...(q !== undefined ? { q } : {}),
    ...(metaRaw !== undefined ? { meta } : {})
  };

  return next();
};

const validateObjectIdParam = (paramName = "id") => (req, res, next) => {
  const value = req.params[paramName];
  if (!value || !mongoose.isValidObjectId(value)) {
    return next(new AppError(400, `Invalid ${paramName}`));
  }
  return next();
};

const validateUserRoleUpdate = (req, res, next) => {
  const errors = [];
  if (!ensureBodyObject(req, errors)) return failIfErrors(errors, next);

  rejectUnexpectedFields(req.body, ["role"], errors);

  const { role } = req.body;
  if (!role) {
    collectError(errors, "role", "Role is required");
  } else if (!Object.values(ROLES).includes(role)) {
    collectError(errors, "role", `Role must be one of: ${Object.values(ROLES).join(", ")}`);
  }

  if (errors.length > 0) return failIfErrors(errors, next);

  req.body = { role };
  return next();
};

const validateUserStatusUpdate = (req, res, next) => {
  const errors = [];
  if (!ensureBodyObject(req, errors)) return failIfErrors(errors, next);

  rejectUnexpectedFields(req.body, ["status"], errors);

  const { status } = req.body;
  if (!status) {
    collectError(errors, "status", "Status is required");
  } else if (!USER_STATUS.includes(status)) {
    collectError(errors, "status", `Status must be one of: ${USER_STATUS.join(", ")}`);
  }

  if (errors.length > 0) return failIfErrors(errors, next);

  req.body = { status };
  return next();
};

module.exports = {
  validateSignup,
  validateLogin,
  validateTransactionCreate,
  validateTransactionUpdate,
  validateTransactionQuery,
  validateObjectIdParam,
  validateUserRoleUpdate,
  validateUserStatusUpdate
};
