import { Page, Locator, expect } from "@playwright/test";

export class SendTransferModal {
  readonly page: Page;
  readonly destinationEmailInput: Locator;
  readonly originAccountDropdown: Locator;
  readonly originAccountOption: Locator;
  readonly ammountToSendInput: Locator;
  readonly cancelSendTransferButton: Locator;
  readonly sendTransferButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.destinationEmailInput = page.getByRole("textbox", {
      name: "Email del destinatario *",
    });
    this.originAccountDropdown = page.getByRole("combobox", {
      name: "Cuenta origen *",
    });
    this.ammountToSendInput = page.getByRole("spinbutton", {
      name: "Monto a enviar *",
    });
    this.originAccountOption = page.getByRole("option", { name: "••••" });
    this.cancelSendTransferButton = page.getByRole("button", {
      name: "Cancelar",
    });
    this.sendTransferButton = page.getByRole("button", { name: "Enviar" });
  }

  async completAndSendTransferForm(destinationEmail: string, amount: number) {
    await expect(this.destinationEmailInput).toBeVisible();
    await this.destinationEmailInput.fill(destinationEmail);
    await this.originAccountDropdown.click();
    await this.originAccountOption.click();
    await this.ammountToSendInput.fill(amount.toString());
    await this.sendTransferButton.click();
  }
}
