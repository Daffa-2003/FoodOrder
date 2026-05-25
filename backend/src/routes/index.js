const express = require('express');
const AuthController = require('../controllers/AuthController');
const MenuController = require('../controllers/MenuController');
const OrderController = require('../controllers/OrderController');
const BalanceController = require('../controllers/BalanceController');
const ProfileController = require('../controllers/ProfileController');
const auth = require('../middlewares/auth');
const admin = require('../middlewares/admin');
const {
  validate,
  registerSchema,
  loginSchema,
  menuSchema,
  updateMenuSchema,
  placeOrderSchema,
  topUpSchema,
  updateProfileSchema
} = require('../validators/schema');

const router = express.Router();

router.post('/auth/register', validate(registerSchema), AuthController.register);
router.post('/auth/login', validate(loginSchema), AuthController.login);

router.get('/menus', MenuController.getAll);
router.get('/menus/:id', MenuController.getById);
router.post('/menus', auth, admin, validate(menuSchema), MenuController.create);
router.put('/menus/:id', auth, admin, validate(updateMenuSchema), MenuController.update);
router.delete('/menus/:id', auth, admin, MenuController.delete);

router.post('/orders', auth, validate(placeOrderSchema), OrderController.placeOrder);
router.get('/orders', auth, OrderController.getMyOrders);
router.get('/orders/:id', auth, OrderController.getOrderById);
router.patch('/orders/:id/cancel', auth, OrderController.cancelOrder);

router.get('/balance', auth, BalanceController.getBalance);
router.post('/balance/topup', auth, validate(topUpSchema), BalanceController.topUp);

router.get('/profile', auth, ProfileController.getProfile);
router.put('/profile', auth, validate(updateProfileSchema), ProfileController.updateProfile);

module.exports = router;