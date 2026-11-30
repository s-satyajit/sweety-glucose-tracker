import { checkDatabaseConnection } from "../config/database.js";

export async function getHealth(req, res, next) {
  try {
    await checkDatabaseConnection();

    res.status(200).json({
      success: true,
      message: "Sweety API is healthy.",
      data: {
        api: "operational",
        database: "connected",
      },
    });
  } catch (error) {
    next(error);
  }
}
