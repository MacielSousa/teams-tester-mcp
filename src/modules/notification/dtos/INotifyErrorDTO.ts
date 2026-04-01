export interface INotifyErrorDTO {
  flowName: string;
  stepFailed: string;
  errorDescription: string;
  evidence?: string;
}
