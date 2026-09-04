import { Router, type IRouter } from "express";
import { GetLiveSnapshotResponse } from "@workspace/api-zod";
import { matches } from "../data/league-data";

const router: IRouter = Router();

router.get("/realtime/snapshot", (_req, res) => {
  const activeMatchIds = matches
    .filter((match) => match.status === "live")
    .map((match) => match.id);

  res.setHeader("Cache-Control", "no-store");
  res.json(
    GetLiveSnapshotResponse.parse({
      version: 1,
      updatedAt: new Date().toISOString(),
      activeMatchIds,
      message: activeMatchIds.length
        ? "توجد مباراة مباشرة الآن"
        : "لا توجد مباريات مباشرة الآن",
    }),
  );
});

export default router;