import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const citizen = await prisma.user.upsert({
    where: { email: "warga@technova.test" },
    update: { name: "Dida Pratama" },
    create: {
      name: "Dida Pratama",
      email: "warga@technova.test",
      passwordHash,
      role: "citizen",
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@technova.test" },
    update: { name: "Admin Dinas PU" },
    create: {
      name: "Admin Dinas PU",
      email: "admin@technova.test",
      passwordHash,
      role: "admin",
    },
  });

  const sampleReports = [
    {
      ticketCode: "TN-2026-001",
      userId: citizen.id,
      reporterName: citizen.name,
      address: "Jl. Soekarno Hatta No. 142 (dekat simpang Samsat)",
      district: "Buahbatu",
      subDistrict: "Sekejati",
      city: "Bandung",
      damageType: "lubang",
      description:
        "Lubang berdiameter sekitar 60 cm di jalur kiri sangat membahayakan pengendara motor saat hujan.",
      status: "pending",
    },
    {
      ticketCode: "TN-2026-002",
      userId: citizen.id,
      reporterName: citizen.name,
      address: "Jl. Raya Darmo depan Taman Bungkul",
      district: "Wonokromo",
      subDistrict: "Darmo",
      city: "Surabaya",
      damageType: "retak",
      description:
        "Aspal retak memanjang dan mulai mengelupas di lajur tengah arah selatan.",
      status: "in_progress",
    },
    {
      ticketCode: "TN-2026-003",
      userId: citizen.id,
      reporterName: citizen.name,
      address: "Jl. Sudirman KM 4 dekat halte bus",
      district: "Kebayoran Baru",
      subDistrict: "Senayan",
      city: "Jakarta Selatan",
      damageType: "amblas",
      description:
        "Permukaan jalan amblas sekitar 15 cm di dekat saluran drainase.",
      status: "resolved",
    },
    {
      ticketCode: "TN-2026-004",
      userId: citizen.id,
      reporterName: citizen.name,
      address: "Gang Melati RT 03",
      district: "Coblong",
      subDistrict: "Dago",
      city: "Bandung",
      damageType: "lainnya",
      description:
        "Laporan pengujian tanpa detail patokan lokasi dan foto lapangan.",
      status: "rejected",
    },
  ];

  const createdReports = [];
  for (const report of sampleReports) {
    const saved = await prisma.report.upsert({
      where: { ticketCode: report.ticketCode },
      update: {
        address: report.address,
        description: report.description,
        status: report.status,
      },
      create: report,
    });
    createdReports.push(saved);
  }

  const existingMessages = await prisma.message.count({
    where: { userId: citizen.id },
  });

  if (existingMessages === 0) {
    await prisma.message.createMany({
      data: [
        {
          userId: citizen.id,
          reportId: createdReports[0]?.id ?? null,
          senderName: "Admin Dinas PU",
          senderRole: "admin",
          subject: "Laporan #TN-2026-001 Diterima",
          body: "Halo Dida, terima kasih atas laporan Anda di Jl. Soekarno Hatta. Tim survei lapangan dijadwalkan melakukan pengecekan dalam 1x24 jam.",
        },
        {
          userId: citizen.id,
          reportId: createdReports[1]?.id ?? null,
          senderName: "Admin Dinas PU",
          senderRole: "admin",
          subject: "Progres Perbaikan #TN-2026-002",
          body: "Selamat siang! Pengaspalan ulang untuk ruas Jl. Raya Darmo sedang dalam tahap pengerjaan oleh tim teknis.",
        },
        {
          userId: citizen.id,
          reportId: createdReports[2]?.id ?? null,
          senderName: "Admin Dinas PU",
          senderRole: "admin",
          subject: "Laporan #TN-2026-003 Selesai Diperbaiki",
          body: "Terima kasih atas partisipasi Anda. Kerusakan jalan amblas di Jl. Sudirman KM 4 telah selesai diperbaiki dan aman dilalui.",
        },
      ],
    });
  }

  const [userCount, reportCount, messageCount] = await Promise.all([
    prisma.user.count(),
    prisma.report.count(),
    prisma.message.count(),
  ]);

  console.log(
    `TechNova seed selesai: Users=${userCount}, Reports=${reportCount}, Messages=${messageCount}`
  );
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
