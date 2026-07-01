const express = require("express");
const v1TaskRoutes = require("./routes/v1/taskRoutes");
const v2TaskRoutes = require("./routes/v2/taskRoutes");

const PORT = 3000;
const app = express();

// Parse incoming JSON request bodies and make them available on req.body

app.use(express.json());

app.use("/api/v1/tasks", v1TaskRoutes);
app.use("/api/v2/tasks", v2TaskRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});