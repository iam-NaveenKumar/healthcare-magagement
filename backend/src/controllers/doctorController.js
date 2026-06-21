const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Private
const getDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find().populate('userId', 'email role');
        const formattedDoctors = doctors.map(doc => {
            const parts = doc.fullName ? doc.fullName.split(' ') : [''];
            return {
                ...doc.toObject(),
                firstName: parts[0] || '',
                lastName: parts.slice(1).join(' ') || '',
                phone: doc.phoneNumber,
                specialization: doc.department,
                email: doc.userId ? doc.userId.email : ''
            };
        });
        res.status(200).json({ success: true, count: formattedDoctors.length, data: formattedDoctors });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create new doctor
// @route   POST /api/doctors
// @access  Private (Admin)
const createDoctor = async (req, res) => {
    try {
        const { email, password, firstName, lastName, fullName, phone, phoneNumber, specialization, department, qualification, experience, availabilityStatus } = req.body;

        const finalFullName = fullName || `${firstName || ''} ${lastName || ''}`.trim();
        const finalPhone = phoneNumber || phone || '0000000000';
        const finalDept = department || specialization || 'General';
        const finalQual = qualification || 'MBBS';

        // Create User first
        const user = await User.create({
            role: 'Doctor',
            email: email,
            password: password || 'Doctor@123'
        });

        // Create Doctor profile
        const doctor = await Doctor.create({
            userId: user._id,
            fullName: finalFullName,
            phoneNumber: finalPhone,
            department: finalDept,
            qualification: finalQual,
            experience: experience || 0,
            availabilityStatus: availabilityStatus || 'Available'
        });

        // Update user profile reference
        user.profileId = doctor._id;
        await user.save();

        res.status(201).json({ success: true, data: doctor });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update doctor
// @route   PUT /api/doctors/:id
// @access  Private (Admin, Doctor)
const updateDoctor = async (req, res) => {
    try {
        let doctor = await Doctor.findById(req.params.id);

        if (!doctor) {
            return res.status(404).json({ success: false, message: 'Doctor not found' });
        }

        doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: doctor });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete doctor
// @route   DELETE /api/doctors/:id
// @access  Private (Admin)
const deleteDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);

        if (!doctor) {
            return res.status(404).json({ success: false, message: 'Doctor not found' });
        }

        await User.findByIdAndDelete(doctor.userId);
        await doctor.deleteOne();

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getDoctors,
    createDoctor,
    updateDoctor,
    deleteDoctor
};
