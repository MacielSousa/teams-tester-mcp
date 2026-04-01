import { injectable, inject } from "tsyringe";
import { INotifyErrorDTO } from "../../dtos/INotifyErrorDTO.js";
import { INotificationProvider } from "../../providers/NotificationProvider/models/INotificationProvider.js";
import { AppError } from "../../../../shared/errors/AppError.js";

@injectable()
export class NotifyTeamsErrorUseCase {
  constructor(
    @inject("NotificationProvider")
    private notificationProvider: INotificationProvider,
  ) {}

  async execute({
    flowName,
    stepFailed,
    errorDescription,
    evidence,
  }: INotifyErrorDTO): Promise<void> {
    if (!flowName || !stepFailed || !errorDescription) {
      throw new AppError("Missing required parameters for the error notification.");
    }

    await this.notificationProvider.sendErrorNotification({
      flowName,
      stepFailed,
      errorDescription,
      evidence,
    });
  }
}
