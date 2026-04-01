import { INotifyErrorDTO } from "../../../dtos/INotifyErrorDTO.js";

export interface INotificationProvider {
  sendErrorNotification(data: INotifyErrorDTO): Promise<void>;
}
