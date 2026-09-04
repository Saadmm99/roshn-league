import { Router, type IRouter } from "express";
import {
  GetMatchParams,
  GetMatchResponse,
  ListMatchesQueryParams,
  ListMatchesResponse,
} from "@workspace/api-zod";
import { matchEvents, matches } from "../data/league-data";

const router: IRouter = Router();

router.get("/matches", (req, res) => {
  const { scope } = ListMatchesQueryParams.parse(req.query);
  const filtered = matches.filter((match) => {
    if (scope === "today") return match.dateLabel === "اليوم";
    if (scope === "upcoming") return match.status === "upcoming";
    if (scope === "results") return match.status === "finished";
    return true;
  });

  res.json(ListMatchesResponse.parse(filtered));
});

router.get("/matches/:id", (req, res) => {
  const { id } = GetMatchParams.parse(req.params);
  const match = matches.find((candidate) => candidate.id === id);

  if (!match) {
    res.status(404).json({ error: "المباراة غير موجودة" });
    return;
  }

  res.json(
    GetMatchResponse.parse({
      ...match,
      stadium: match.venue,
      events: matchEvents[match.id] ?? [],
    }),
  );
});

export default router;