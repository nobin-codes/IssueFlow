
import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = Number(process.env.PORT) || 5000;

const startServer = async (): Promise<void> => {
  await connectDatabase();

  const server = app.listen(PORT, () => {
    console.log(`IssueFlow API running at http://localhost:${PORT}`);
  });

  process.on("SIGTERM", () => {
    server.close(() => {
      console.log("IssueFlow server closed.");
      process.exit(0);
    });
  });
};

void startServer();
