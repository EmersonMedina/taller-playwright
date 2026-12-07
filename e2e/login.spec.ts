import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/loginPage";
import TestData from "../data/testData.json" with { type: "json" };
import { DashboardPage } from "../pages/dashboardPage";

let loginPage: LoginPage;
let dashboardPage: DashboardPage;
let testData = structuredClone(TestData);

test.beforeEach(async ({ page }) => {
  loginPage = new LoginPage(page);
  dashboardPage = new DashboardPage(page);
  await loginPage.visitarPaginaLogin();
});

test("TC-1 Verificar login exitoso con datos válidos", async ({ page }) => {
  await loginPage.completarYHacerClickEnLogin(testData.usuarioValido);
  await expect(page).toHaveURL("http://localhost:3000/dashboard", {
    timeout: 10000,
  });
});
