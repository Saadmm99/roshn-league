import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bootstrapRouter from "./bootstrap";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bootstrapRouter);

export default router;
