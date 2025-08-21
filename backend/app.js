 
const express = require("express");
const cors = require("cors");
const recipesRoutes = require("./routes/recipes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/recipes", recipesRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Backend running at http://localhost:${PORT}`));
