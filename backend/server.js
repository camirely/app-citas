const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Conectar MongoDB
mongoose
	.connect(process.env.MONGODB_URI)
	.then(() => console.log("Conectado a MongoDB - citas_db"))
	.catch((err) => console.error("Error de conexión:", err));

app.use('/api/appointments', require('./src/routes/appointmentRoutes'));

app.get("/", (req, res) => {
	res.send("Hello World from Backend!");
});

app.listen(port, () => {
	console.log(`Backend corriendo en http://localhost:${port}`);
});