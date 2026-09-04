import { Router, type IRouter } from "express";
import { ListStandingsResponse } from "@workspace/api-zod";
import { standings } from "../data/league-data";

const router: IRouter = Router();

router.get("/standings", (_req, res) => {
  res.json(ListStandingsResponse.parse(standings));
});

export default router;