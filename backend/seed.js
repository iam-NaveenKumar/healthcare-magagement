const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');

        const adminEmail = 'admin@healthcare.com';
        const adminExists = await User.findOne({ email: adminEmail });
        
        if (adminExists) {
            console.log('Admin user already exists! You can log in with:');
            console.log(`Email: ${adminEmail}`);
            process.exit(0);
        }

        await User.create({
            role: 'Admin',
            email: adminEmail,
            password: 'adminpassword123'
        });

        console.log('Admin account created successfully!');
        console.log('--- LOGIN DETAILS ---');
        console.log(`Email: ${adminEmail}`);
        console.log(`Password: adminpassword123`);
        console.log('---------------------');
        process.exit(0);
    } catch (error) {
        console.error('Error creating admin:', error);
        process.exit(1);
    }
};

seedAdmin();
