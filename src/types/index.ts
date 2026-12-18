import type { DamageType, ReportStatus } from "@/lib/validators";

export interface ClientUser {
  id: number;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
}

export interface ReportItem {
  id: number;
  ticketCode: string;
  userId: number;
  reporterName: string;
  address: string;
  district: string;
  subDistrict: string;
  city: string;
  damageType: DamageType | string;
  description: string;
  imageUrl: string | null;
  status: ReportStatus | string;
  createdAt: string;
  updatedAt: string;
}

export interface ReportCounts {
  pending: number;
  in_progress: number;
  resolved: number;
  rejected: number;
}

export interface MessageItem {
  id: number;
  userId: number;
  reportId: number | null;
  senderName: string;
  senderRole: string;
  subject: string;
  body: string;
  createdAt: string;
  report?: {
    id: number;
    ticketCode: string;
    address: string;
    status: string;
  } | null;
}
