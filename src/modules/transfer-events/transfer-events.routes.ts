import { Router } from "express";
import { validate } from "../../middleware/validate";
import type { TransferEventsController } from "./controllers/transfer-events.controller";
import { transferEventsBatchSchema } from "./transfers.schema";

export function createTransferEventsRouter(
	controller: TransferEventsController,
): Router {
	const router = Router();

	router.get("/", controller.getAll);
	router.post(
		"/transfers",
		validate({ body: transferEventsBatchSchema }),
		controller.createTransfers,
	);

	return router;
}
