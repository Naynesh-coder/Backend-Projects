const { default: mongoose } = require("mongoose");

const connectDb = async () => {
  try {
   await mongoose.connect(process.env.MONGO_URI);
   console.log("mongodb connected");
  } catch (error) {
   console.log("error while connecting db", error);
  }
};

module.exports = connectDb;