const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateUserStatus
} = require('../controllers/userController');

const router = express.Router();

router.use(authenticateToken);
router.use(isAdmin);
router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
router.patch('/:id/status', updateUserStatus);

module.exports = router;
