const mongoose = require('mongoose');

const connectDB =  async () => {
    
         try{
            await mongoose.connect(process.env.MONGODB_URL);
            console.log('connected to mongodb');
         }
         catch(error){
            console.log("failed to connect to mongodb" , error);
         }

}

module.exports = connectDB;