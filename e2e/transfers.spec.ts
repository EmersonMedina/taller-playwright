import { test, expect } from "@playwright/test";
import { DashboardPage } from "../pages/dashboardPage";
import { SendTransferModal } from "../pages/sendTransferModal";
import TestData from "../data/testData.json" with { type: "json" };
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";

let dashboardPage: DashboardPage;
let sendTransferModal: SendTransferModal;
let testData = structuredClone(TestData);

const senderUserAuthFile = fileURLToPath(
  new URL("../playwright/.auth/senderUser.json", import.meta.url),
);
const receiverUserAuthFile = fileURLToPath(
  new URL("../playwright/.auth/receiverUser.json", import.meta.url),
);

const senderUserDataFilePath = fileURLToPath(
  new URL("../playwright/.data/senderUser.data.json", import.meta.url),
);

const senderUserData: { email: string; password: string } = JSON.parse(
  await readFile(senderUserDataFilePath, "utf8"),
);

// const receiverUserDataFilePath = fileURLToPath(
//   new URL("../playwright/.data/receiverUser.data.json", import.meta.url),
// );

// const receiverUserData: { email: string; password: string } = JSON.parse(
//   await readFile(receiverUserDataFilePath, "utf8"),
// );

const senderUserTest = test.extend({
  storageState: senderUserAuthFile,
});

const receiverUserTest = test.extend({
  storageState: receiverUserAuthFile,
});

test.beforeEach(async ({ page }) => {
  dashboardPage = new DashboardPage(page);
  sendTransferModal = new SendTransferModal(page);
  await dashboardPage.visitDashboardPage();
  await expect(dashboardPage.dashboardTitle).toBeVisible();
});

senderUserTest("TC-1 Send Money", async ({ page }) => {
  await dashboardPage.sendMoneyButton.click();
  await sendTransferModal.completAndSendTransferForm(senderUserData.email, 100);
  await expect(
    page.getByText("Transferencia enviada a " + senderUserData.email),
  ).toBeVisible({ timeout: 10000 });
});

receiverUserTest("TC-2 Verify received transfer", async ({ page }) => {
  await expect(page.getByText("Transferencia de").first()).toBeVisible({
    timeout: 10000,
  });
});

receiverUserTest(
  "TC-3 Verify received transfer sent by API",
  async ({ page, request }) => {
    //* Get data from saved files
    const senderUserDataFilePath = fileURLToPath(
      new URL("../playwright/.data/senderUser.data.json", import.meta.url),
    );
    const senderUserData = JSON.parse(
      await readFile(senderUserDataFilePath, "utf8"),
    );
    const senderUserEmail = senderUserData.email;
    await expect(
      senderUserEmail,
      "Sender user email is not defined. Could not get it from the data file.",
    ).toBeDefined();

    const senderUserAuthFilePath = fileURLToPath(
      new URL("../playwright/.auth/senderUser.json", import.meta.url),
    );
    const senderUserAuthData = JSON.parse(
      await readFile(senderUserAuthFilePath, "utf8"),
    );

    const jwtSenderUser = senderUserAuthData.origins[0]?.localStorage.find(
      (item: any) => item.name === "jwt",
    )?.value as string;

    await expect(
      jwtSenderUser,
      "JWT token for sender user is not defined. Could not get it from the auth file.",
    ).toBeDefined();

    //* Get the sender user's accounts and perform the transfer
    const accountsSenderResponse = await request.get(
      "http://localhost:3000/api/accounts",
      {
        headers: {
          Authorization: `Bearer ${jwtSenderUser}`,
        },
      },
    );

    await expect(
      accountsSenderResponse.ok(),
      "Failed to fetch accounts for sender user. Please check the API response.",
    ).toBeTruthy();

    const accountsSenderData = await accountsSenderResponse.json();

    await expect(
      accountsSenderData.length,
      "Accounts data for sender user is not defined. Could not get it from the API response.",
    ).toBeGreaterThan(0);

    const accountIdSender = accountsSenderData[0]._id;

    const aleatoryAmount = Math.floor(Math.random() * 100) + 1;

    const transferResponse = await request.post(
      "http://localhost:6007/api/transactions/transfer",
      {
        headers: {
          Authorization: `Bearer ${jwtSenderUser}`,
        },
        data: {
          fromAccountId: accountIdSender,
          toEmail: testData.usuarioValido.email,
          amount: aleatoryAmount,
        },
      },
    );

    await expect(
      transferResponse.ok(),
      "Failed to create transfer via API. Please check the API response.",
    ).toBeTruthy();

    //* Verify at the UI level that the receiving user has received the transfer sent by API
    await page.reload();
    await page.waitForLoadState("domcontentloaded");

    await expect(dashboardPage.receivedTransfersList.first()).toContainText(
      "Transferencia de " + senderUserEmail,
    );

    const ammountRegex = new RegExp(aleatoryAmount.toFixed(2).toString());

    await expect(
      dashboardPage.receivedTransfersAmmountsList.first(),
    ).toContainText(ammountRegex);
  },
);
