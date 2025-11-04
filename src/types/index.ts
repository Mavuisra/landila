// Types pour l'authentification
export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'analyst' | 'viewer' | 'editor';
  phone?: string;
  organization?: string;
  is_verified: boolean;
  created_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password_confirm: string;
  phone?: string;
  organization?: string;
}

// Types pour la cartographie
export interface Province {
  id: number;
  name: string;
  code: string;
  population?: number;
  area_km2?: number;
  governor?: string;
  geometry: any;
  created_at: string;
  updated_at: string;
}

export interface Territory {
  id: number;
  name: string;
  code: string;
  province: number;
  province_name: string;
  administrator?: string;
  population?: number;
  geometry: any;
  created_at: string;
  updated_at: string;
}

export interface GovernmentStructure {
  id: number;
  name: string;
  structure_type: 'ministry' | 'institution' | 'agency' | 'commission' | 'office';
  parent?: number;
  description?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  is_active: boolean;
  children_count: number;
  created_at: string;
  updated_at: string;
}

export interface ExecutivePosition {
  id: number;
  title: string;
  position_type: 'president' | 'prime_minister' | 'minister' | 'deputy_minister' | 'secretary' | 'director' | 'governor' | 'mayor';
  structure: number;
  structure_name: string;
  structure_type: string;
  holder?: string;
  start_date?: string;
  end_date?: string;
  is_current: boolean;
  biography?: string;
  photo?: string;
  created_at: string;
  updated_at: string;
}

export interface GovernmentAction {
  id: number;
  title: string;
  description: string;
  action_type: 'visit' | 'inauguration' | 'meeting' | 'announcement' | 'project' | 'ceremony';
  location: any;
  location_lat?: number;
  location_lng?: number;
  province?: number;
  province_name?: string;
  territory?: number;
  territory_name?: string;
  executive: number;
  executive_name?: string;
  executive_title?: string;
  date: string;
  end_date?: string;
  participants?: string;
  outcomes?: string;
  media_files: any[];
  is_public: boolean;
  created_by?: number;
  created_at: string;
  updated_at: string;
}

export interface GovernmentIndicator {
  id: number;
  name: string;
  description: string;
  indicator_type: 'economic' | 'social' | 'environmental' | 'governance' | 'infrastructure';
  unit: string;
  value: number;
  target_value?: number;
  progress_percentage?: number;
  province?: number;
  province_name?: string;
  territory?: number;
  territory_name?: string;
  year: number;
  quarter?: number;
  source?: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

// Types pour les ministères
export interface Ministry {
  id: number;
  name: string;
  acronym: string;
  description?: string;
  mission?: string;
  vision?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  logo?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Minister {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  gender: 'M' | 'F';
  birth_date?: string;
  birth_place?: string;
  education?: string;
  experience?: string;
  photo?: string;
  biography?: string;
  is_current: boolean;
  created_at: string;
  updated_at: string;
}

export interface MinistryPosition {
  id: number;
  ministry: number;
  ministry_name: string;
  minister: number;
  minister_name: string;
  position_type: 'minister' | 'deputy_minister' | 'secretary' | 'director' | 'deputy_director' | 'advisor';
  title: string;
  start_date: string;
  end_date?: string;
  is_current: boolean;
  responsibilities?: string;
  created_at: string;
  updated_at: string;
}

export interface MinistryIndicator {
  id: number;
  ministry: number;
  ministry_name: string;
  name: string;
  description: string;
  category: 'budget' | 'performance' | 'output' | 'impact' | 'efficiency';
  unit: string;
  current_value: number;
  target_value?: number;
  progress_percentage?: number;
  previous_value?: number;
  growth_rate?: number;
  year: number;
  quarter?: number;
  source?: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface MinistryBudget {
  id: number;
  ministry: number;
  ministry_name: string;
  budget_type: 'initial' | 'revised' | 'executed';
  year: number;
  total_amount: number;
  capital_expenditure?: number;
  operational_expenditure?: number;
  execution_rate?: number;
  source?: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface MinistryProject {
  id: number;
  ministry: number;
  ministry_name: string;
  name: string;
  description: string;
  objectives?: string;
  start_date: string;
  end_date?: string;
  duration_days?: number;
  budget?: number;
  status: 'planned' | 'ongoing' | 'completed' | 'suspended' | 'cancelled';
  progress_percentage: number;
  responsible_person?: string;
  partners?: string;
  outcomes?: string;
  challenges?: string;
  created_by?: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface MinistryReport {
  id: number;
  ministry: number;
  ministry_name: string;
  title: string;
  report_type: 'annual' | 'quarterly' | 'monthly' | 'special';
  period_start: string;
  period_end: string;
  period_duration?: number;
  summary: string;
  key_achievements?: string;
  challenges?: string;
  recommendations?: string;
  file_url?: string;
  file_size?: number;
  is_public: boolean;
  created_by?: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

// Types pour les engagements
export interface CommitmentCategory {
  id: number;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface GovernmentCommitment {
  id: number;
  title: string;
  description: string;
  commitment_type: 'electoral' | 'policy' | 'program' | 'international' | 'sectoral';
  category: number;
  category_name: string;
  category_color: string;
  status: 'draft' | 'published' | 'in_progress' | 'completed' | 'delayed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';
  announcement_date: string;
  start_date: string;
  target_date: string;
  completion_date?: string;
  responsible_ministry?: string;
  responsible_person?: string;
  stakeholders?: string;
  estimated_budget?: number;
  allocated_budget?: number;
  spent_budget?: number;
  budget_utilization?: number;
  progress_percentage: number;
  completion_rate: number;
  province?: string;
  territory?: string;
  location?: string;
  source?: string;
  reference_document?: string;
  is_public: boolean;
  is_verified: boolean;
  created_by?: number;
  created_by_name?: string;
  updated_by?: number;
  updated_by_name?: string;
  created_at: string;
  updated_at: string;
  days_remaining?: number;
  is_overdue: boolean;
}

export interface CommitmentMilestone {
  id: number;
  commitment: number;
  commitment_title: string;
  title: string;
  description?: string;
  target_date: string;
  completion_date?: string;
  is_completed: boolean;
  progress_percentage: number;
  days_remaining?: number;
  is_overdue: boolean;
  created_at: string;
  updated_at: string;
}

export interface CommitmentIndicator {
  id: number;
  commitment: number;
  commitment_title: string;
  name: string;
  description?: string;
  unit: string;
  baseline_value?: number;
  target_value: number;
  current_value?: number;
  achievement_percentage?: number;
  growth_rate?: number;
  measurement_method?: string;
  frequency: string;
  is_achieved: boolean;
  created_at: string;
  updated_at: string;
}

export interface CommitmentUpdate {
  id: number;
  commitment: number;
  commitment_title: string;
  title: string;
  description: string;
  progress_percentage?: number;
  achievements?: string;
  challenges?: string;
  next_steps?: string;
  supporting_documents: any[];
  is_public: boolean;
  created_by?: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface CommitmentEvaluation {
  id: number;
  commitment: number;
  commitment_title: string;
  evaluation_type: 'internal' | 'external' | 'citizen' | 'expert';
  evaluator: string;
  evaluation_date: string;
  overall_score?: number;
  methodology?: string;
  findings: string;
  recommendations?: string;
  report_url?: string;
  is_public: boolean;
  created_by?: number;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

// Types pour l'API
export interface ApiResponse<T> {
  count: number;
  next?: string;
  previous?: string;
  results: T[];
}

export interface ApiError {
  detail: string;
  [key: string]: any;
}

