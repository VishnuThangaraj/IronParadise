import mongoose from "mongoose";
// import dns from "dns";
import env from "./env.js";

// Force DNS to use Atlas in Local
// try {
//   dns.setServers(["8.8.8.8", "1.1.1.1"]);
// } catch (e) {
//   console.warn("Could not set custom DNS servers:", e);
// }

let connectionPromise: Promise<typeof mongoose> | null = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(env.MONGO_URI as string)
      .then((conn) => {
        console.log(
          `MongoDB Connected: ${conn.connection.host} ${conn.connection.port}`,
        );
        return conn;
      })
      .catch((error: any) => {
        connectionPromise = null;
        console.error(`Error: ${error.message}`);
        throw error;
      });
  }

  return connectionPromise;
};

export default connectDB;
