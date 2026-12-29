export interface Applicant {
  id: string;
  nama: string;
  nisn: string;
  asalSekolah: string;
  jurusan: string;
  whatsapp: string;
  email: string;
  alamat: string;
  tanggalDaftar: string;
  status: "Diterima" | "Proses Verifikasi" | "Cadangan";
}

export interface ProgramDetail {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  desc: string;
  prospects: string[];
  skills: string[];
  features: string[];
  color: string;
  lightBg: string;
  iconName: "TrendingUp" | "Sprout" | "Monitor" | "Briefcase" | string;
  imgUrl: string;
  status?: 'draft' | 'published' | 'archived';
  published_at?: string;
}

export interface Article {
  id: string;
  category: "Kegiatan" | "Prestasi" | "Informasi" | string;
  date: string;
  title: string;
  summary: string;
  content: string;
  imageUrl?: string;
  image_url?: string;
  views: number;
  likes: number;
  status?: 'draft' | 'published' | 'archived';
  published_at?: string;
}

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  icon?: string | null;
  parent_id?: string | null;
  order_index: number;
  is_visible: boolean;
  open_in_new_tab: boolean;
  created_at?: string;
  updated_at?: string;
  children?: MenuItem[];
}

export interface MediaAsset {
  id: string;
  file_name: string;
  storage_path: string;
  public_url: string;
  file_type: string;
  file_size_kb: number;
  alt_text?: string | null;
  uploaded_by?: string | null;
  created_at?: string;
}

export interface PageSection {
  id: string;
  section_type: 'hero' | 'profile' | 'programs' | 'spmb' | 'news' | 'faq' | 'newsletter' | 'custom_html';
  order_index: number;
  is_visible: boolean;
  config: Record<string, any>;
  created_at?: string;
  updated_at?: string;
}

export interface AdminRole {
  id: string;
  role_name: string;
  description: string | null;
  created_at?: string;
}

export interface AdminPermission {
  id: string;
  role_id: string;
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete';
  allowed: boolean;
  created_at?: string;
}

export interface AdminUser {
  id: string;
  user_id: string;
  role_id: string;
  full_name: string;
  created_at?: string;
  updated_at?: string;
}

export interface CustomFieldDefinition {
  id: string;
  table_name: 'programs' | 'articles';
  field_key: string;
  label: string;
  field_type: 'text' | 'textarea' | 'number' | 'boolean' | 'select';
  options?: string[] | null;
  order_index: number;
  is_required: boolean;
  created_at?: string;
  updated_at?: string;
}

