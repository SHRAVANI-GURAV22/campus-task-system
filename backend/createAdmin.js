require("dotenv").config()

const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const User = require("./models/User")

async function createAdmin(){

try{

await mongoose.connect(process.env.MONGO_URI)

console.log("MongoDB Connected")

// check if admin exists
const existingAdmin = await User.findOne({email:"admin@indiraicem.ac.in"})

if(existingAdmin){
console.log("Admin already exists")
process.exit()
}

const hashedPassword = await bcrypt.hash("admin123",10)

const admin = new User({
name:"Admin",
email:"admin@indiraicem.ac.in",
password:hashedPassword,
role:"admin"
})

await admin.save()

console.log("Admin created successfully")

process.exit()

}catch(err){

console.log(err)

}

}

createAdmin()