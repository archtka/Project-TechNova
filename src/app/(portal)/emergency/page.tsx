import { Flame, HeartPulse, MessageCircle, PhoneCall, ShieldAlert } from "lucide-react";

const EMERGENCY_CONTACTS = [
  {
    name: "Posko Darurat Dinas PU (Jalan & Jembatan)",
    number: "0811-2233-4455",
    tel: "081122334455",
    description:
      "Untuk laporan jalan amblas mendadak, jembatan retak parah, atau pohon tumbang menghalangi jalur utama.",
    icon: PhoneCall,
  },
  {
    name: "WhatsApp Pengaduan Cepat TechNova",
    number: "0812-3456-7890",
    tel: "081234567890",
    description:
      "Layanan respon cepat untuk pengiriman koordinat darurat dan foto kondisi membahayakan.",
    icon: MessageCircle,
  },
  {
    name: "Kepolisian (Kecelakaan / Pengaturan Lalu Lintas)",
    number: "110",
    tel: "110",
    description:
      "Hubungi segera apabila kerusakan jalan memicu kecelakaan lalu lintas atau kemacetan total.",
    icon: ShieldAlert,
  },
  {
    name: "Ambulans & Layanan Medis Darurat",
    number: "119",
    tel: "119",
    description:
      "Layanan gawat darurat medis 24 jam jika terdapat korban kecelakaan di lokasi jalan rusak.",
    icon: HeartPulse,
  },
  {
    name: "Pemadam Kebakaran & Penyelamatan",
    number: "113",
    tel: "113",
    description:
      "Bantuan evakuasi, pembersihan tumpahan oli/material berbahaya, atau longsor bahu jalan.",
    icon: Flame,
  },
];

export default function EmergencyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#021526]">
          Pusat Panggilan Darurat
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Gunakan nomor di bawah ini jika kerusakan jalan membahayakan keselamatan
          pengguna jalan secara langsung.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {EMERGENCY_CONTACTS.map((contact) => {
          const Icon = contact.icon;
          return (
            <article
              key={contact.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#021526] text-[#E2E2B6]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-base font-bold text-[#021526]">
                  {contact.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {contact.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="font-mono text-lg font-extrabold text-[#03346E]">
                  {contact.number}
                </span>
                <a
                  href={`tel:${contact.tel}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#021526] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#03346E]"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  Hubungi
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
