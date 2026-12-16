import { AppError } from "../utils/AppError.js";

// RBAC: allows the request through only if the logged-in user's role is listed.
// Must run AFTER `protect`, because it relies on req.user.
// Usage: router.post("/", protect, authorize("organizer", "admin"), createGame);
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new AppError("Not authenticated. Please log in.", 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(
        "You do not have permission to perform this action.",
        403,
      );
    }
    next();
  };
}