const express = require('express');
const router = express.Router();
const schemeController = require('../controllers/schemeController');

router.post('/', schemeController.createScheme);
router.put('/:id', schemeController.updateScheme);
router.delete('/:id', schemeController.deleteScheme);

module.exports = router;
