import pino from "pino-http";

const logger = pino();

export default defineEventHandler((event) => {
	/** Skip health checks, which are polled by kubernetes liveness and readiness probes. */
	if (event.path === "/api/health") return;

	if (process.env.NODE_ENV === "production") {
		logger(event.node.req, event.node.res);
	}
});
