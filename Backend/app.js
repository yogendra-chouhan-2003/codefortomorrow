import express from "express"
import mongoose from "mongoose";
import dotenv from "dotenv"
dotenv.config()
import UserRoutes from "./routes/user.router.js"
const app = express();

mongoose.connect(process.env.MONGODB_URL)
.then((result) => {
    console.log(result);
    console.log("database is connected!!");
    app.use(express.json());
    app.listen(process.env.PORT,() => {
        console.log("server started!!");
        app.use("/user",UserRoutes);
    })
})
.catch((error) => {
    console.log(error);
    console.log("database is not connected!!");
})