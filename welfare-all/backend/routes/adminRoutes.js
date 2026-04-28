const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const schemeController = require('../controllers/schemeController');

router.post('/metrics', adminController.createMetrics);
router.put('/metrics/:id', adminController.updateMetrics);
router.delete('/metrics/:id', adminController.deleteMetrics);
router.get('/metrics', adminController.listMetrics);

// expose schemes listing to admin frontend
router.get('/schemes', schemeController.listSchemes);

module.exports = router;
