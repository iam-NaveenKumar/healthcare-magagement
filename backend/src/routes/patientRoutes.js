const express = require('express');
const router = express.Router();
const { getPatients, createPatient, updatePatient, deletePatient } = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getPatients)
    .post(protect, authorize('Admin', 'Receptionist'), createPatient);

router.route('/:id')
    .put(protect, authorize('Admin', 'Receptionist', 'Patient'), updatePatient)
    .delete(protect, authorize('Admin'), deletePatient);

module.exports = router;
