const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { isViewerOrHigher } = require('../middleware/roleCheck');
const { getDashboardSummary, getMonthlyOverview } = require('../controllers/dashboardController');

const router = express.Router();

router.use(authenticateToken);
router.get('/summary', isViewerOrHigher, getDashboardSummary);
router.get('/monthly', isViewerOrHigher, getMonthlyOverview);

module.exports = router;
