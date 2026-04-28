const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

// POST body should contain reportType, startDate, endDate, state, district, scheme, format, lang
router.post('/', reportController.generateReport);
router.get('/recent', reportController.listRecent);

module.exports = router;
