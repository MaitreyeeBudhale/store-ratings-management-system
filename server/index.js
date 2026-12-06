const express = require('express')
const cors = require('cors')
// const connectDB = require('./config/db')
require("dotenv").config();
const pool=require('./config/db')

const authRoutes = require('./routes/authRoutes')
const storeRoutes = require('./routes/storeRoutes')
const ratingsRoutes = require('./routes/ratingsRoutes')
const adminRoutes = require('./routes/adminRoutes')
const ownerRoutes = require('./routes/ownerRoutes')
const app = express()
app.use(cors())
app.use(express.json());


const startServer = async () => {
    try {
        await pool.query("SELECT NOW()");

        console.log("Database connection successful!");

        app.listen(process.env.PORT, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });
    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
    }
};

startServer();

app.use('/api/auth', authRoutes)
app.use('/api/stores', storeRoutes)
app.use('/api/ratings', ratingsRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/owner', ownerRoutes)


// app.listen(process.env.PORT, () => {
//     console.log(`Server is running on ${process.env.PORT} port`)
// })