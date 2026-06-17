import { demoMemories, demoOutages } from "../src/lib/demo-data";
import {
  clearDemoData,
  closeMySqlPool,
  insertMemory,
  insertOutageReports
} from "../src/lib/services/mysql";

async function main() {
  await clearDemoData("hackathon-demo-user");
  await insertOutageReports(demoOutages);
  await Promise.all(
    demoMemories.map((content) =>
      insertMemory({
      userId: "hackathon-demo-user",
      role: "system",
      content,
      topic: "demo",
      createdAt: new Date()
      })
    )
  );

  console.log("Seeded MySQL demo outages and memory records.");
  await closeMySqlPool();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
