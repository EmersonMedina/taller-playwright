import { Page, Locator } from "@playwright/test";

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator("input[name='email']");
    this.passwordInput = page.locator("input[name='password']");
    this.loginButton = page.getByTestId("boton-login");
  }

  async visitarPaginaLogin() {
    await this.page.goto("http://localhost:3000/login");
  }

  async completarFormularioLogin(loginData: {
    email: string;
    password: string;
  }) {
    await this.emailInput.fill(loginData.email);
    await this.passwordInput.fill(loginData.password);
  }

  async hacerClickEnBotonLogin() {
    await this.loginButton.click();
  }

  async completarYHacerClickEnLogin(loginData: {
    email: string;
    password: string;
  }) {
    await this.completarFormularioLogin(loginData);
    await this.hacerClickEnBotonLogin();
  }
}
