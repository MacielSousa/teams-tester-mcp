import { INotificationProvider } from "../models/INotificationProvider.js";
import { INotifyErrorDTO } from "../../../dtos/INotifyErrorDTO.js";
import { AppError } from "../../../../../shared/errors/AppError.js";

export class TeamsNotificationProvider implements INotificationProvider {
  async sendErrorNotification(data: INotifyErrorDTO): Promise<void> {
    const webhookUrl = process.env.TEAMS_WEBHOOK_URL;

    if (!webhookUrl) {
      throw new AppError("TEAMS_WEBHOOK_URL is not configured in process.env", 500);
    }

    const messageCard = {
      "@type": "MessageCard",
      "@context": "http://schema.org/extensions",
      themeColor: "D32F2F",
      summary: `Test Automation Failure: ${data.flowName}`,
      sections: [
        {
          activityTitle: `🚨 Test Failed: ${data.flowName}`,
          activitySubtitle: "Automated AI Testing Agent",
          facts: [
            { name: "Failed Step:", value: data.stepFailed },
            { name: "Error:", value: data.errorDescription },
          ],
          markdown: true,
        },
      ],
    };

    if (data.evidence) {
      messageCard.sections[0].facts.push({
        name: "Evidence:",
        value: data.evidence,
      });
    }

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(messageCard),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new AppError(
          `Teams webhook failed with status ${response.status}: ${errText}`,
          response.status,
        );
      }
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to send Teams notification: ${error?.message || error}`, 500);
    }
  }
}
