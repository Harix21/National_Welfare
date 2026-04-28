const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.get('/summary', dashboardController.getSummary);
router.get('/metrics', dashboardController.getMetrics);
router.get('/district-performance', dashboardController.getDistrictPerformance);
router.get('/monthly-trend', dashboardController.getMonthlyTrend);
router.get('/fund-utilization', dashboardController.getFundUtilization);

module.exports = router;
