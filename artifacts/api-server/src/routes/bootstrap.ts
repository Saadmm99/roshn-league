import { Router, type IRouter } from "express";
import { GetBootstrapResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bootstrap", (_req, res) => {
  const data = GetBootstrapResponse.parse({
    siteName: "دوري روشن",
    siteNameLatin: "Douri Roshan",
    locale: "ar-SA",
    direction: "rtl",
    currentPhase: 1,
    phaseLabel: "تجهيز البنية الأساسية",
    database: "Supabase PostgreSQL",
    authentication: "Supabase Auth",
    storage: "Supabase Storage",
  });
  res.json(data);
});

export default router;