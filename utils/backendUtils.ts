import { APIRequestContext, Page, Request } from "@playwright/test";

export class BackendUtils {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  static async EnviarRequestDeBackend(
    request: APIRequestContext,
    endpoint: string,
    data: any,
  ) {
    const response = await request.post(endpoint, {
      data: data,
      headers: {
        "Content-Type": "application/json",
      },
    });

    const responseBody = await response.json();
    return responseBody;
  }
}
