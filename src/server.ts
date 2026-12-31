import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import todosRouter from "./routes/todos";

dotenv.config();

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/todos", todosRouter);

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
