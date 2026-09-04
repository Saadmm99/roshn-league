import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bootstrapRouter from "./bootstrap";
import matchesRouter from "./matches";
import standingsRouter from "./standings";
import realtimeRouter from "./realtime";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bootstrapRouter);
router.use(matchesRouter);
router.use(standingsRouter);
router.use(realtimeRouter);

export default router;
