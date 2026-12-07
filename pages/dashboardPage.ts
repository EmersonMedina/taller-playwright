import { Page, Locator } from "@playwright/test";

export class DashboardPage {
  readonly page: Page;
  readonly dashboardTitle: Locator;
  readonly addAccountButton: Locator;
  readonly sendMoneyButton: Locator;
  readonly receivedTransfersList: Locator;
  readonly receivedTransfersAmmountsList: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dashboardTitle = page.getByTestId("titulo-dashboard");
    this.addAccountButton = page.getByTestId("tarjeta-agregar-cuenta");
    this.sendMoneyButton = page.getByTestId("boton-enviar");
    this.receivedTransfersList = page.locator(
      '[data-testid="descripcion-transaccion"]',
    );
    this.receivedTransfersAmmountsList = page.locator(
      '[data-testid="monto-transaccion"]',
    );
  }

  async visitDashboardPage() {
    await this.page.goto("http://localhost:3000/dashboard");
  }
}
