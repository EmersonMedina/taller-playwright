import { test, expect } from "@playwright/test";
import { RegisterPage } from "../pages/registerPage";
import TestData from "../data/testData.json" with { type: "json" };

let registerPage: RegisterPage;
let testData = structuredClone(TestData);

test.beforeEach(async ({ page }) => {
  registerPage = new RegisterPage(page);
  await registerPage.visitarPaginaRegistro();
});

test("TC-1 Verificación de elementos visuales en la página de registro", async () => {
  await expect(registerPage.firstNameInput).toBeVisible();
  await expect(registerPage.lastNameInput).toBeVisible();
  await expect(registerPage.emailInput).toBeVisible();
  await expect(registerPage.passwordInput).toBeVisible();
  await expect(registerPage.registerButton).toBeVisible();
});

test("TC-2 Verificar boton registro está inhabilitado por defecto", async ({
  page,
}) => {
  await page.waitForTimeout(3000);
  await expect(registerPage.registerButton).toBeDisabled();
});

test("TC-3 Verificar boton registro se habilita al llenar todos los campos obligatorios", async () => {
  await registerPage.completarFormularioRegistro(testData.usuarioValido);
  await expect(registerPage.registerButton).toBeEnabled();
});

test("TC-4 Verificar redireccionamiento a pagina de inicio de sesión al hacer click en el boton 'Iniciar Sesión'", async ({
  page,
}) => {
  await registerPage.hacerClickEnBotonLogin();
  await expect(page).toHaveURL("http://localhost:3000/login");
});

test("TC-5 Verificar registro exitoso con datos válidos", async ({ page }) => {
  const email = `usuario${crypto.randomUUID()}@example.com`; // Genera un correo electrónico único para cada prueba
  testData.usuarioValido.email = email; // Actualiza el correo electrónico en los datos de prueb  a
  await registerPage.completarFormularioRegistro(testData.usuarioValido);
  await registerPage.hacerClickEnBotonRegistro();
  await expect(page.getByText("Registro exitoso")).toBeVisible({
    timeout: 10000,
  });
});

test("TC-6 Verificar mensaje de error al intentar registrar con un correo electrónico ya registrado", async ({
  page,
}) => {
  const email = `usuario${crypto.randomUUID()}@example.com`; // Genera un correo electrónico único para cada prueba
  testData.usuarioValido.email = email; // Actualiza el correo electrónico en los datos de prueba
  await registerPage.completarFormularioRegistro(testData.usuarioValido);
  await registerPage.hacerClickEnBotonRegistro();
  await expect(page.getByText("Registro exitoso")).toBeVisible();
  await registerPage.visitarPaginaRegistro();
  await registerPage.completarFormularioRegistro(testData.usuarioValido);
  await registerPage.hacerClickEnBotonRegistro();
  await expect(page.getByText("Email already in use")).toBeVisible();
  await expect(page.getByText("Registro exitoso")).not.toBeVisible();
});

test("TC-7 Verificar registro exitoso con datos válidos verificando respuesta de la API", async ({
  page,
}) => {
  const email = `usuario${crypto.randomUUID()}@example.com`; // Genera un correo electrónico único para cada prueba
  testData.usuarioValido.email = email; // Actualiza el correo electrónico en los datos de prueba
  const responsePromise = page.waitForResponse(
    "http://localhost:6007/api/auth/signup",
  );
  await registerPage.completarFormularioRegistro(testData.usuarioValido);
  await registerPage.hacerClickEnBotonRegistro();
  const response = await responsePromise;
  expect(response.status()).toBe(201);
  await expect(page.getByText("Registro exitoso")).toBeVisible();
});

test("TC-8 Generar Sign Up desde la API", async ({ page }) => {
  const email = `usuario${crypto.randomUUID()}@example.com`; // Genera un correo electrónico único para cada prueba
  testData.usuarioValido.email = email; // Actualiza el correo electrónico en los datos de prueba
  const response = await page.request.post(
    "http://localhost:6007/api/auth/signup",
    {
      data: testData.usuarioValido,
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  expect(response.status()).toBe(201);
  const responseBody = await response.json();
  expect(responseBody).toHaveProperty("token");
  expect(responseBody.user).toMatchObject({
    id: expect.any(String),
    firstName: testData.usuarioValido.firstName,
    lastName: testData.usuarioValido.lastName,
    email,
  });
});

test("TC-8 Generar Sign Up desde la API y devolviendo error 500", async ({
  page,
}) => {
  const email = `usuario${crypto.randomUUID()}@example.com`;
  testData.usuarioValido.email = email;

  await page.route("**/api/auth/signup", async (route) => {
    await route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ message: "Internal server error" }),
    });
  });

  const responsePromise = page.waitForResponse(
    "http://localhost:6007/api/auth/signup",
  );
  await registerPage.completarFormularioRegistro(testData.usuarioValido);
  await registerPage.hacerClickEnBotonRegistro();

  const response = await responsePromise;
  await expect(response.status()).toBe(500);
  await expect(page.getByText("Internal server error")).toBeVisible();
});
