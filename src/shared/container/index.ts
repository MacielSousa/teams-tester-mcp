import { container } from "tsyringe";
import { INotificationProvider } from "../../modules/notification/providers/NotificationProvider/models/INotificationProvider.js";
import { TeamsNotificationProvider } from "../../modules/notification/providers/NotificationProvider/implementations/TeamsNotificationProvider.js";

container.registerSingleton<INotificationProvider>(
  "NotificationProvider",
  TeamsNotificationProvider,
);
