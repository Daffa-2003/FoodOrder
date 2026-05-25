const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  email: Joi.string().email().max(100).required(),
  password: Joi.string().min(6).max(100).required(),
  address: Joi.string().allow('', null).max(500)
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const menuSchema = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  price: Joi.number().positive().precision(2).required(),
  stock: Joi.number().integer().min(0).required(),
  category: Joi.string().min(1).max(50).required()
});

const updateMenuSchema = Joi.object({
  name: Joi.string().min(1).max(100),
  price: Joi.number().positive().precision(2),
  stock: Joi.number().integer().min(0),
  category: Joi.string().min(1).max(50)
}).min(1);

const orderItemSchema = Joi.object({
  menuId: Joi.number().integer().positive().required(),
  quantity: Joi.number().integer().min(1).required()
});

const placeOrderSchema = Joi.object({
  items: Joi.array().items(orderItemSchema).min(1).required()
});

const topUpSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required()
});

const updateProfileSchema = Joi.object({
  name: Joi.string().min(1).max(100),
  email: Joi.string().email().max(100),
  address: Joi.string().allow('', null).max(500)
}).min(1);

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }
    next();
  };
};

module.exports = {
  registerSchema,
  loginSchema,
  menuSchema,
  updateMenuSchema,
  placeOrderSchema,
  topUpSchema,
  updateProfileSchema,
  validate
};