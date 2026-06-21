const express = require('express');
const router = express.Router();
const { getDoctors, createDoctor, updateDoctor, deleteDoctor } = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getDoctors)
    .post(protect, authorize('Admin'), createDoctor);

router.route('/:id')
    .put(protect, authorize('Admin', 'Doctor'), updateDoctor)
    .delete(protect, authorize('Admin'), deleteDoctor);

module.exports = router;
