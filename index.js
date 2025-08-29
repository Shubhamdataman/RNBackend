const express = require("express");
const cors = require("cors");
require("dotenv").config();
const dbConnect = require("./config/database");
const allRoutes = require("./routes/appRoutes");
const { swaggerUi, swaggerSpec } = require("./config/swagger");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
app.use("/api/v1", allRoutes);
dbConnect();
app.get("/", (req, res) => {
  res.send("Setup sahi h bhai ");
});
