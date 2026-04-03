import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import lessonsRouter from "./lessons";
import programsRouter from "./programs";
import progressRouter from "./progress";
import searchRouter from "./search";
import chatbotRouter from "./chatbot";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(lessonsRouter);
router.use(programsRouter);
router.use(progressRouter);
router.use(searchRouter);
router.use(chatbotRouter);
router.use(dashboardRouter);
router.use(adminRouter);

export default router;
