// ============================================================
// ConsultaOS Nicaragua — API Client (Typed)
// ============================================================

import type {
  Doctor, Specialty, ContentPost, Appointment, ClinicalNote,
  Payment, AuditLog, Notification, FinanceSummary, AvailabilitySlot,
  CreateAppointmentPayload, PatientDashboardData, DoctorDashboardData,
} from '@/data/types'

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8787/api"

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  pagination?: { page: number; limit: number; total: number; totalPages: number }
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

class ApiClient {
  private token: string | null = null

  constructor() {
    // Las sesiones se manejan mediante cookies HttpOnly seguras según el PRD
  }

  setToken(token: string | null) {
    this.token = token
  }

  getToken() {
    return this.token
  }

  async request<T>(method: string, path: string, body?: unknown): Promise<ApiResponse<T>> {
    const headers: Record<string, string> = { "Content-Type": "application/json" }
    if (this.token) headers["Authorization"] = `Bearer ${this.token}`

    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      credentials: "include" // Requisito crítico para cookies de sesión cruzadas HttpOnly (CORS)
    })

    const json = await res.json()
    if (!res.ok) throw new ApiError(json.error || "Request failed", res.status)
    return json
  }

  // ─── Auth ────────────────────────────────────────────────
  async register(data: { email: string; full_name: string; password: string; role?: string; phone?: string }) {
    const res = await this.request<{ user: { id: string; email: string; full_name: string; role: string; phone?: string }; token: string }>("POST", "/auth/register", data)
    if (res.data?.token) this.setToken(res.data.token)
    return res
  }

  async login(email: string, password: string) {
    const res = await this.request<{ user: { id: string; email: string; full_name: string; role: string; phone?: string }; token: string }>("POST", "/auth/login", { email, password })
    if (res.data?.token) this.setToken(res.data.token)
    return res
  }

  async me() {
    return this.request<{ id: string; email: string; full_name: string; role: string; phone?: string }>("GET", "/auth/me")
  }

  async logout() { this.setToken(null) }

  // ─── Public ──────────────────────────────────────────────
  async getSpecialties() { return this.request<Specialty[]>("GET", "/public/specialties") }

  async getDoctors(params?: Record<string, string>) {
    const qs = params ? "?" + new URLSearchParams(params).toString() : ""
    return this.request<Doctor[]>("GET", `/public/doctors${qs}`)
  }

  async getDoctor(slug: string) { return this.request<Doctor>("GET", `/public/doctors/${slug}`) }

  async getPublicDoctorAvailability(id: string) { return this.request<AvailabilitySlot[]>("GET", `/public/doctors/${id}/availability`) }

  async getArticles() { return this.request<ContentPost[]>("GET", "/public/articles") }

  async getArticle(slug: string) { return this.request<ContentPost>("GET", `/public/articles/${slug}`) }

  // ─── Patient ─────────────────────────────────────────────
  async getPatientDashboard() { return this.request<PatientDashboardData>("GET", "/patient/dashboard") }

  async getPatientAppointments() { return this.request<Appointment[]>("GET", "/patient/appointments") }

  async createAppointment(data: CreateAppointmentPayload) { return this.request<Appointment>("POST", "/patient/appointments", data) }

  async cancelAppointment(id: string, reason?: string) { return this.request<Appointment>("PATCH", `/patient/appointments/${id}/cancel`, { reason }) }

  async getFamilyMembers() { return this.request<any[]>("GET", "/patient/family-members") }

  async createFamilyMember(data: any) { return this.request<any>("POST", "/patient/family-members", data) }

  async submitIntake(appointmentId: string, data: any) { return this.request<any>("POST", `/patient/intake/${appointmentId}`, data) }

  async getPatientDocuments() { return this.request<any[]>("GET", "/patient/documents") }

  // ─── Doctor ──────────────────────────────────────────────
  async getDoctorDashboard() { return this.request<DoctorDashboardData>("GET", "/doctor/dashboard") }

  async getDoctorProfile() { return this.request<Doctor>("GET", "/doctor/profile") }

  async updateDoctorProfile(data: Partial<Doctor>) { return this.request<Doctor>("PATCH", "/doctor/profile", data) }

  async getDoctorAppointments(params?: Record<string, string>) {
    const qs = params ? "?" + new URLSearchParams(params).toString() : ""
    return this.request<Appointment[]>("GET", `/doctor/appointments${qs}`)
  }

  async createDoctorAppointment(data: any) { return this.request<Appointment>("POST", "/doctor/appointments", data) }

  async updateAppointmentStatus(id: string, status: string) { return this.request<Appointment>("PATCH", `/doctor/appointments/${id}/status`, { status }) }

  async getDoctorPatients() { return this.request<any[]>("GET", "/doctor/patients") }

  async createClinicalNote(data: any) { return this.request<ClinicalNote>("POST", "/doctor/clinical-notes", data) }

  async getFinanceSummary(period?: string) { return this.request<FinanceSummary>("GET", `/doctor/finance/summary?period=${period || "today"}`) }

  async getDoctorServices() { return this.request<any[]>("GET", "/doctor/services") }

  async createDoctorService(data: any) { return this.request<any>("POST", "/doctor/services", data) }

  async getDoctorAvailability() { return this.request<AvailabilitySlot[]>("GET", "/doctor/availability") }

  async createAvailabilityRule(data: any) { return this.request<AvailabilitySlot>("POST", "/doctor/availability", data) }

  async getDoctorContent() { return this.request<ContentPost[]>("GET", "/doctor/content") }

  async createContent(data: any) { return this.request<ContentPost>("POST", "/doctor/content", data) }

  async createPayment(data: any) { return this.request<Payment>("POST", "/doctor/payments", data) }

  async getDoctorNotifications() { return this.request<Notification[]>("GET", "/doctor/notifications") }

  // ─── Admin ───────────────────────────────────────────────
  async getAdminDashboard() { return this.request<any>("GET", "/admin/dashboard") }

  async getAdminDoctors(params?: Record<string, string>) {
    const qs = params ? "?" + new URLSearchParams(params).toString() : ""
    return this.request<Doctor[]>("GET", `/admin/doctors${qs}`)
  }

  async updateDoctorVerification(id: string, status: string, reason?: string) {
    return this.request<any>("PATCH", `/admin/doctors/${id}/verification`, { status, reason })
  }

  async getAdminSpecialties() { return this.request<Specialty[]>("GET", "/admin/specialties") }

  async createSpecialty(data: any) { return this.request<Specialty>("POST", "/admin/specialties", data) }

  async getAdminReviews() { return this.request<any[]>("GET", "/admin/reviews") }

  async moderateReview(id: string, status: string, reason?: string) {
    return this.request<any>("PATCH", `/admin/reviews/${id}/moderation`, { status, reason })
  }

  async getAdminContent() { return this.request<ContentPost[]>("GET", "/admin/content") }

  async moderateContent(id: string, status: string) {
    return this.request<any>("PATCH", `/admin/content/${id}/moderation`, { status })
  }

  async getAuditLogs(page?: number) { return this.request<AuditLog[]>("GET", `/admin/audit-logs?page=${page || 1}`) }

  async getPlans() { return this.request<any[]>("GET", "/admin/plans") }

  async createPlan(data: any) { return this.request<any>("POST", "/admin/plans", data) }

  async updatePlan(id: string, data: any) { return this.request<any>("PATCH", `/admin/plans/${id}`, data) }

  async uploadFile(file: File, category = "medical_document", visibility = "private") {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("category", category)
    formData.append("visibility", visibility)

    const headers: Record<string, string> = {}
    if (this.token) headers["Authorization"] = `Bearer ${this.token}`

    const res = await fetch(`${API_BASE}/files/upload`, {
      method: "POST",
      headers,
      body: formData,
      credentials: "include"
    })

    const json = await res.json()
    if (!res.ok) throw new ApiError(json.error || "Upload failed", res.status)
    return json
  }
}

export const api = new ApiClient()
