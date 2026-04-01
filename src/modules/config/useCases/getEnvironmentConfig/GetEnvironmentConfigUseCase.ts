import { injectable } from "tsyringe";
import { AppError } from "../../../../shared/errors/AppError.js";

interface IResponse {
  url: string;
  username?: string;
  password?: string;
}

@injectable()
export class GetEnvironmentConfigUseCase {
  async execute(environment: string): Promise<IResponse> {
    const env = environment?.toUpperCase() || "STAGING";
    
    const url = process.env[`${env}_URL`];
    if (!url) {
      throw new AppError(`Environment ${env}_URL is not configured in .env.`, 500);
    }

    return {
      url: url,
      username: process.env[`${env}_USER`],
      password: process.env[`${env}_PASS`],
    };
  }
}
