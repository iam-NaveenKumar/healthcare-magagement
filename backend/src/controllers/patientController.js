const Patient = require('../models/Patient');
const User = require('../models/User');

// @desc    Get all patients
// @route   GET /api/patients
// @access  Private
const getPatients = async (req, res) => {
    try {
        const patients = await Patient.find().populate('userId', 'email role');
        const formattedPatients = patients.map(pat => {
            const parts = pat.fullName ? pat.fullName.split(' ') : [''];
            const birthYear = new Date().getFullYear() - (pat.age || 30);
            return {
                ...pat.toObject(),
                firstName: parts[0] || '',
                lastName: parts.slice(1).join(' ') || '',
                phone: pat.phoneNumber,
                dateOfBirth: `${birthYear}-01-01`,
                email: pat.userId ? pat.userId.email : ''
            };
        });
        res.status(200).json({ success: true, count: formattedPatients.length, data: formattedPatients });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Create new patient
// @route   POST /api/patients
// @access  Private (Admin, Receptionist)
const createPatient = async (req, res) => {
    try {
        const { email, password, firstName, lastName, fullName, age, dateOfBirth, gender, phone, phoneNumber, bloodGroup, address, medicalHistory } = req.body;

        const finalFullName = fullName || `${firstName || ''} ${lastName || ''}`.trim();
        const finalPhone = phoneNumber || phone || '0000000000';
        
        let calculatedAge = age;
        if (!calculatedAge && dateOfBirth) {
            calculatedAge = new Date().getFullYear() - new Date(dateOfBirth).getFullYear();
        }

        // Create User first
        const user = await User.create({
            role: 'Patient',
            email: email,
            password: password || 'Patient@123'
        });

        // Create Patient profile
        const patient = await Patient.create({
            userId: user._id,
            fullName: finalFullName,
            age: calculatedAge || 30,
            gender: gender || 'Other',
            phoneNumber: finalPhone,
            bloodGroup: bloodGroup || 'Unknown',
            address: address || 'N/A',
            medicalHistory: medicalHistory || ''
        });

        // Update user profile reference
        user.profileId = patient._id;
        await user.save();

        res.status(201).json({ success: true, data: patient });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update patient
// @route   PUT /api/patients/:id
// @access  Private
const updatePatient = async (req, res) => {
    try {
        let patient = await Patient.findById(req.params.id);

        if (!patient) {
            return res.status(404).json({ success: false, message: 'Patient not found' });
        }

        patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: patient });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete patient
// @route   DELETE /api/patients/:id
// @access  Private
const deletePatient = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id);

        if (!patient) {
            return res.status(404).json({ success: false, message: 'Patient not found' });
        }

        await User.findByIdAndDelete(patient.userId);
        await patient.deleteOne();

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getPatients,
    createPatient,
    updatePatient,
    deletePatient
};
