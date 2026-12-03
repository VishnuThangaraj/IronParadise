import type { Request, Response, NextFunction } from "express";
import userService from "../user/user.service.js";
import MessageService from "./message.service.js";
import { sendResponse } from "../../shared/utils/response.js";

class MessageController {
  // fetch User Details
  public async fetchAllUserDetails(
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const users = await userService.getUserDetails();
      sendResponse(res, 200, "User Details fetched successfully", users);
    } catch (error) {
      next(error);
    }
  }

  // send broadcast email (queued in background)
  public async sendMessage(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await MessageService.sendBroadcastMessage(req.body);
      sendResponse(
        res,
        202,
        `Broadcast email queued for ${result.totalRecipients} recipient(s) — sending in background!`,
        result,
      );
    } catch (error) {
      next(error);
    }
  }
}

export default new MessageController();
