const express = require('express');
const router = express.Router();
const filterController = require('../controllers/filterController');

router.get('/states', filterController.getStates);
router.get('/districts', filterController.getDistricts);
router.get('/schemes', filterController.getSchemes);

module.exports = router;
