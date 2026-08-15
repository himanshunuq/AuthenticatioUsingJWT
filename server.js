import app from "./src/app.js";
import connectDB from "./src/Database/dbConnection.js";

connectDB();

const PORT = process.env.PORT || 7002;

app.listen(PORT, () => {
  console.log(`Authentication Running on port ${PORT}`);
});
