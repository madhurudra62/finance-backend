const express = require('express');
const { register, login } = require('../controllers/authController');
const { loginValidation, userValidation } = require('../middleware/validation');
const router = express.Router();

router.post('/register', userValidation, register);
router.post('/login', loginValidation, login);

module.exports = router;
