import { Page, Locator } from "@playwright/test";

export class CreateAccountModal {
  readonly page: Page;
  readonly accountTypeDropdown: Locator;
  readonly ammountInput: Locator;
  readonly cancelCreateAccountButton: Locator;
  readonly createAccountButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.accountTypeDropdown = page.getByRole("combobox", {
      name: "Tipo de cuenta *",
    });
    this.ammountInput = page.getByRole("spinbutton", {
      name: "Monto inicial *",
    });
    this.cancelCreateAccountButton = page.getByTestId(
      "boton-cancelar-crear-cuenta",
    );
    this.createAccountButton = page.getByTestId("boton-crear-cuenta");
  }

  async seleccionarTipoDeCuenta(tipoDeCuenta: string) {
    await this.accountTypeDropdown.click();
    await this.page.getByRole("option", { name: tipoDeCuenta }).click();
  }

  async llenarMonto(monto: string) {
    await this.ammountInput.fill(monto);
  }
}
