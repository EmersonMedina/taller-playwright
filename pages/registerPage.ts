import { Page, Locator, expect } from "@playwright/test";

export class RegisterPage {
  readonly page: Page;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly registerButton: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstNameInput = page.locator("input[name='firstName']");
    this.lastNameInput = page.locator("input[name='lastName']");
    this.emailInput = page.locator("input[name='email']");
    this.passwordInput = page.locator("input[name='password']");
    this.registerButton = page.getByTestId("boton-registrarse");
    this.loginButton = page.getByTestId("boton-login-header-signup");
  }

  async visitarPaginaRegistro() {
    await this.page.goto("http://localhost:3000");
  }

  async completarFormularioRegistro(registerData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) {
    await expect(this.firstNameInput).toBeVisible();
    await this.firstNameInput.fill(registerData.firstName);
    await this.lastNameInput.fill(registerData.lastName);
    await this.emailInput.fill(registerData.email);
    await this.passwordInput.fill(registerData.password);
  }

  async hacerClickEnBotonRegistro() {
    await this.registerButton.click();
  }

  async hacerClickEnBotonLogin() {
    await this.loginButton.click();
  }

  async completarYHacerClickEnRegistro(registerData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) {
    await this.completarFormularioRegistro(registerData);
    await this.hacerClickEnBotonRegistro();
  }
}
