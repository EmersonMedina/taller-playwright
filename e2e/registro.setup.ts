import { test as setup, expect } from "@playwright/test";
import { BackendUtils } from "../utils/backendUtils";
import { LoginPage } from "../pages/loginPage";
import { DashboardPage } from "../pages/dashboardPage";
import { CreateAccountModal } from "../pages/createAccountModal";
import TestData from "../data/testData.json" with { type: "json" };
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "path";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

const senderUserAuthFile = "playwright/.auth/senderUser.json";
const senderUserDataFile = "playwright/.data/senderUser.data.json";
const receiverUserAuthFile = "playwright/.auth/receiverUser.json";

let loginPage: LoginPage;
let modalCreateAccount: CreateAccountModal;
let dashboardPage: DashboardPage;
let testData = structuredClone(TestData);

setup.beforeEach(async ({ page }) => {
  loginPage = new LoginPage(page);
  modalCreateAccount = new CreateAccountModal(page);
  dashboardPage = new DashboardPage(page);
  await loginPage.visitarPaginaLogin();
});

setup("Create user that sends money", async ({ page, request }) => {
  const email = `sender${crypto.randomUUID()}@example.com`;

  const newUserResponse = await BackendUtils.EnviarRequestDeBackend(
    request,
    "http://localhost:6007/api/auth/signup",
    { ...testData.usuarioValido, email },
  );

  if (newUserResponse.status() !== 201) {
    throw new Error(
      `Failed to create user via API. Status: ${newUserResponse.status()}`,
    );
  }

  const newUserResponseBody = await newUserResponse.json();

  await writeFile(
    path.resolve(currentDirectory, "..", senderUserDataFile),
    JSON.stringify(
      {
        ...newUserResponseBody.user,
        password: testData.usuarioValido.password,
      },
      null,
      2,
    ),
  );

  await loginPage.completarYHacerClickEnLogin({
    email,
    password: testData.usuarioValido.password,
  });
  await dashboardPage.addAccountButton.click();
  await modalCreateAccount.seleccionarTipoDeCuenta("Débito");
  await modalCreateAccount.llenarMonto("1000");
  await modalCreateAccount.createAccountButton.click();
  await expect(page.getByText("¡Cuenta creada exitosamente!")).toBeVisible();
  await page.context().storageState({ path: senderUserAuthFile });
});

setup.describe.configure({ mode: "serial" });

setup("Create user that receives money", async ({ page, request }) => {
  const newUserResponse = await BackendUtils.EnviarRequestDeBackend(
    request,
    "http://localhost:6007/api/auth/signup",
    testData.usuarioValido,
  );

  if (newUserResponse.status() === 201) {
    await loginPage.completarYHacerClickEnLogin(testData.usuarioValido);
    await dashboardPage.addAccountButton.click();
    await modalCreateAccount.seleccionarTipoDeCuenta("Débito");
    await modalCreateAccount.llenarMonto("1000");
    await modalCreateAccount.createAccountButton.click();
    await expect(page.getByText("¡Cuenta creada exitosamente!")).toBeVisible();
  }
});


setup("Login with user that receives money", async ({ page, request }) => {
  await loginPage.completarYHacerClickEnLogin(testData.usuarioValido);
  await expect(page).toHaveURL("http://localhost:3000/dashboard");
  await page.context().storageState({ path: receiverUserAuthFile });
});
