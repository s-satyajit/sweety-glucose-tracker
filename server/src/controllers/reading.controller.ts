import type { Request, Response, NextFunction } from "express";

import {
  createReadingSchema,
  updateReadingSchema,
  readingIdSchema,
} from "../validators/reading.validator.js";

import {
  addReading,
  getAllReadings,
  getReading,
  editReading,
  removeReading,
} from "../services/reading.service.js";

function validateId(id: unknown) {
  if (typeof id !== "string") {
    return null;
  }

  return readingIdSchema.safeParse(id);
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const validation = createReadingSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.issues[0].message,
        code: "VALIDATION_ERROR",
      });
    }

    const reading = await addReading(
      req.user.id,
      validation.data
    );

    return res.status(201).json({
      success: true,
      message: "Reading added successfully.",
      data: { reading },
    });
  } catch (error: unknown) {
    next(error);
  }
}

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const readings = await getAllReadings(req.user.id);

    return res.status(200).json({
      success: true,
      data: { readings },
    });
  } catch (error: unknown) {
    next(error);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction) {
  try {
    const idValidation = validateId(req.params.id);

    if (!idValidation || !idValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid reading ID.",
        code: "VALIDATION_ERROR",
      });
    }

    const reading = await getReading(
      req.user.id,
      idValidation.data
    );

    return res.status(200).json({
      success: true,
      data: { reading },
    });
  } catch (error: unknown) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const idValidation = validateId(req.params.id);

    if (!idValidation || !idValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid reading ID.",
        code: "VALIDATION_ERROR",
      });
    }

    const validation = updateReadingSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.issues[0].message,
        code: "VALIDATION_ERROR",
      });
    }

    const reading = await editReading(
      req.user.id,
      idValidation.data,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Reading updated successfully.",
      data: { reading },
    });
  } catch (error: unknown) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const idValidation = validateId(req.params.id);

    if (!idValidation || !idValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid reading ID.",
        code: "VALIDATION_ERROR",
      });
    }

    await removeReading(req.user.id, idValidation.data);

    return res.status(200).json({
      success: true,
      message: "Reading deleted successfully.",
    });
  } catch (error: unknown) {
    next(error);
  }
}
