const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { isViewerOrHigher, isAdminOrAnalyst } = require('../middleware/roleCheck');
const { transactionValidation } = require('../middleware/validation');
const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction
} = require('../controllers/transactionController');

const router = express.Router();

router.use(authenticateToken);
router.get('/', isViewerOrHigher, getTransactions);
router.get('/:id', isViewerOrHigher, getTransactionById);
router.post('/', isAdminOrAnalyst, transactionValidation, createTransaction);
router.put('/:id', isAdminOrAnalyst, transactionValidation, updateTransaction);
router.delete('/:id', isAdminOrAnalyst, deleteTransaction);

module.exports = router;
