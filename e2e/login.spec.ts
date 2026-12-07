import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/loginPage";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

let loginPage: LoginPage;
const senderUserDataFilePath = fileURLToPath(
  new URL("../playwright/.data/senderUser.data.json", import.meta.url),
);

test.beforeEach(async ({ page }) => {
  loginPage = new LoginPage(page);
  await loginPage.visitarPaginaLogin();
});

test("TC-1 Verificar login exitoso con datos válidos", async ({ page }) => {
  const senderUserData: { email: string; password: string } = JSON.parse(
    await readFile(senderUserDataFilePath, "utf8"),
  );
  await loginPage.completarYHacerClickEnLogin(senderUserData);
  await expect(page).toHaveURL("http://localhost:3000/dashboard", {
    timeout: 10000,
  });
});
