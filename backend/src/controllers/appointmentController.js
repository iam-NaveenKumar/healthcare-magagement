const Appointment = require('../models/Appointment');

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find().populate('patient').populate('doctor');
        
        const formattedAppointments = appointments.map(apt => {
            const aptObj = apt.toObject();
            
            if (aptObj.patient && aptObj.patient.fullName) {
                const patParts = aptObj.patient.fullName.split(' ');
                aptObj.patient.firstName = patParts[0] || '';
                aptObj.patient.lastName = patParts.slice(1).join(' ') || '';
            }
            
            if (aptObj.doctor && aptObj.doctor.fullName) {
                const docParts = aptObj.doctor.fullName.split(' ');
                aptObj.doctor.firstName = docParts[0] || '';
                aptObj.doctor.lastName = docParts.slice(1).join(' ') || '';
            }
            
            return aptObj;
        });
        
        res.status(200).json({ success: true, count: formattedAppointments.length, data: formattedAppointments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private
const createAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.create(req.body);
        res.status(201).json({ success: true, data: appointment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = async (req, res) => {
    try {
        let appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: appointment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAppointments,
    createAppointment,
    updateAppointment
};
