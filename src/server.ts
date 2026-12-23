
import app from "./app";
import { initializeDatabase } from "./db/initialize";

const PORT = 4000;

initializeDatabase();

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
