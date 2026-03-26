const Joi = require("joi");

const updateRoleSchema = Joi.object({
  role: Joi.string().valid("passenger", "staff", "inspector", "admin").required(),
});

const createUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().email().required(),
  role: Joi.string().valid("passenger", "staff", "inspector", "admin").default("passenger"),
  phone: Joi.string().allow(""),
  password: Joi.string().min(6).max(128).allow(""),
  isActive: Joi.boolean().default(true),
});

const updateUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80),
  email: Joi.string().email(),
  role: Joi.string().valid("passenger", "staff", "inspector", "admin"),
  phone: Joi.string().allow(""),
  isActive: Joi.boolean(),
  language: Joi.string().valid("vi", "en"),
  theme: Joi.string().valid("light", "dark", "system"),
}).min(1);

const updateUserStatusSchema = Joi.object({
  isActive: Joi.boolean().required(),
});

const getUsersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  role: Joi.string().valid("passenger", "staff", "inspector", "admin"),
  q: Joi.string().trim().allow(""),
  sortBy: Joi.string().valid("createdAt", "name", "email").default("createdAt"),
  sortOrder: Joi.string().valid("asc", "desc").default("desc"),
});

module.exports = {
  updateRoleSchema,
  getUsersQuerySchema,
  createUserSchema,
  updateUserSchema,
  updateUserStatusSchema,
};
