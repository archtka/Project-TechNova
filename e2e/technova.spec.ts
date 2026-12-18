import { expect, test } from "@playwright/test";

test.describe("TechNova End-to-End Flows", () => {
  test("1. Landing page renders and unauthenticated user is redirected from /dashboard to /signin", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Sampaikan Keluhanmu!/i })
    ).toBeVisible();

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/signin$/);
    await expect(page.getByRole("heading", { name: "TECHNOVA" })).toBeVisible();
  });

  test("2. Unauthenticated API request to /api/reports returns 401", async ({
    request,
  }) => {
    const res = await request.get("/api/reports");
    expect(res.status()).toBe(401);
  });

  test("3. Citizen can sign in, submit a road damage report, see it in /status, and reply in /messages", async ({
    page,
  }) => {
    await page.goto("/signin");
    await page.getByLabel("Email").fill("warga@technova.test");
    await page.getByLabel("Kata Sandi").fill("password123");
    await page.getByRole("button", { name: "Masuk" }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByRole("heading", { name: "Sampaikan Keluhanmu" })
    ).toBeVisible();

    // Navigasi ke form laporan lengkap
    await page.goto("/reports/new");
    const uniqueAddress = `Jl. Pengujian E2E No. ${Date.now()}`;

    await page.getByLabel("Alamat / Patokan Lokasi").fill(uniqueAddress);
    await page.getByLabel("Kecamatan").fill("Cicendo");
    await page.getByLabel("Kelurahan").fill("Pasirkaliki");
    await page.getByLabel("Kota / Kabupaten").fill("Bandung");
    await page.getByLabel("Jenis Kerusakan").selectOption("lubang");
    await page
      .getByLabel("Keterangan Detail")
      .fill("Lubang cukup dalam di jalur utama, diuji melalui Playwright E2E.");

    await page.getByRole("button", { name: "Kirim Laporan" }).click();

    await expect(page).toHaveURL(/\/status$/);
    await expect(page.getByText(uniqueAddress)).toBeVisible();

    // Cek pesan konfirmasi otomatis di /messages dan kirim balasan
    await page.goto("/messages");
    await expect(page.getByRole("heading", { name: "Kotak Pesan" })).toBeVisible();

    const replyBody = `Konfirmasi tambahan dari warga (${Date.now()})`;
    await page.getByLabel("Tulis Balasan").fill(replyBody);
    await page.getByRole("button", { name: "Kirim Balasan" }).click();

    await expect(page.getByText("Balasan berhasil dikirim!")).toBeVisible();
    await expect(page.getByText(replyBody).first()).toBeVisible();
  });

  test("4. Admin can sign in and update report status persistently", async ({
    page,
  }) => {
    await page.goto("/signin");
    await page.getByLabel("Email").fill("admin@technova.test");
    await page.getByLabel("Kata Sandi").fill("password123");
    await page.getByRole("button", { name: "Masuk" }).click();

    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto("/status");
    await expect(page.getByText(/Mode Admin Dinas/i)).toBeVisible();

    const statusSelect = page.getByLabel("Ubah status TN-2026-001");
    await expect(statusSelect).toBeVisible();

    await statusSelect.selectOption("in_progress");
    await expect(statusSelect).toHaveValue("in_progress");

    // Reload halaman untuk membuktikan perubahan tersimpan di database SQL
    await page.reload();
    await expect(page.getByLabel("Ubah status TN-2026-001")).toHaveValue(
      "in_progress"
    );

    // Kembalikan ke status semula agar database demo tetap konsisten
    await page.getByLabel("Ubah status TN-2026-001").selectOption("pending");
    await expect(page.getByLabel("Ubah status TN-2026-001")).toHaveValue(
      "pending"
    );
  });
});
