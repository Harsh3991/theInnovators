// Core Data Models for Agentic AI Predictive Maintenance System

// Agent Types
export interface AgentStatus {
  id: string;
  name: string;
  type: AgentType;
  status: 'active' | 'idle' | 'error' | 'maintenance';
  lastAction: string;
  performance: AgentPerformance;
  uptime: number;
}

export interface AgentPerformance {
  successRate: number;
  responseTime: number;
  tasksCompleted: number;
  errorCount: number;
  efficiency: number;
}

export enum AgentType {
  MASTER = 'master',
  DIAGNOSIS = 'diagnosis',
  SCHEDULING = 'scheduling',
  ENGAGEMENT = 'engagement',
  FEEDBACK = 'feedback',
  UEBA = 'ueba'
}

// Vehicle Data Models
export interface Vehicle {
  id: string;
  vin: string;
  make: string;
  model: string;
  year: number;
  customerId: string;
  telematics: VehicleTelematics;
  maintenanceHistory: MaintenanceRecord[];
  sensorData: SensorData;
  healthScore: number;
  nextServiceDue: Date;
  currentLocation: Location;
}

export interface VehicleTelematics {
  mileage: number;
  engineHours: number;
  fuelEfficiency: number;
  drivingBehavior: DrivingBehavior;
  lastUpdate: Date;
  diagnosticTroubleCodes: string[];
}

export interface DrivingBehavior {
  averageSpeed: number;
  hardBraking: number;
  rapidAcceleration: number;
  idleTime: number;
  nightDriving: number;
  cityDriving: number;
  highwayDriving: number;
}

export interface SensorData {
  engineTemperature: number;
  batteryVoltage: number;
  oilPressure: number;
  tirePressure: TirePressure;
  brakeWear: BrakeWear;
  transmissionFluid: number;
  coolantLevel: number;
  timestamp: Date;
  abnormalReadings: string[];
}

export interface TirePressure {
  frontLeft: number;
  frontRight: number;
  rearLeft: number;
  rearRight: number;
}

export interface BrakeWear {
  frontLeft: number;
  frontRight: number;
  rearLeft: number;
  rearRight: number;
}

export interface Location {
  latitude: number;
  longitude: number;
  address: string;
}

// Maintenance Models
export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  serviceDate: Date;
  serviceType: ServiceType;
  componentsServiced: string[];
  cost: number;
  serviceCenter: string;
  technician: string;
  notes: string;
  followUpRequired: boolean;
  customerSatisfaction: number;
  mileageAtService?: number;
  nextServiceDue?: Date;
}

export interface MaintenancePrediction {
  id: string;
  vehicleId: string;
  component: string;
  failureProbability?: number;
  severity: MaintenanceSeverity;
  recommendedAction: string;
  predictedDate: Date;
  confidence: number;
  costEstimate?: number;
  estimatedCost?: number;
  urgency?: UrgencyLevel;
  rootCauseCategory?: string;
  serviceType: ServiceType;
  description: string;
  riskFactors: string[];
}

export enum ServiceType {
  ROUTINE = 'routine',
  REPAIR = 'repair',
  EMERGENCY = 'emergency',
  RECALL = 'recall',
  INSPECTION = 'inspection'
}

export enum MaintenanceSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum UrgencyLevel {
  IMMEDIATE = 'immediate',
  URGENT = 'urgent',
  MODERATE = 'moderate',
  LOW = 'low'
}

// Service Appointment Models
export interface ServiceAppointment {
  id: string;
  vehicleId: string;
  customerId: string;
  serviceCenter: ServiceCenter;
  scheduledDate: Date;
  estimatedDuration: number;
  predictedIssues: MaintenancePrediction[];
  status: AppointmentStatus;
  priority: number;
  serviceAdvisor: string;
  confirmationSent: boolean;
  remindersSent: number;
}

export interface ServiceCenter {
  id: string;
  name: string;
  location: Location;
  capacity: ServiceCapacity;
  operatingHours: OperatingHours;
  services: ServiceType[];
  expertise: string[];
  currentLoad: number;
  rating: number;
  certifications: string[];
}

export interface ServiceCapacity {
  totalBays: number;
  availableBays: number;
  specializedBays: Record<string, number>;
  maxDailyAppointments: number;
  currentBookings: number;
}

export interface OperatingHours {
  monday: TimeSlot;
  tuesday: TimeSlot;
  wednesday: TimeSlot;
  thursday: TimeSlot;
  friday: TimeSlot;
  saturday: TimeSlot;
  sunday: TimeSlot;
}

export interface TimeSlot {
  open: string;
  close: string;
  isOpen: boolean;
}

export enum AppointmentStatus {
  SCHEDULED = 'scheduled',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
  RESCHEDULED = 'rescheduled'
}

// Customer Communication Models
export interface CustomerCommunication {
  id: string;
  customerId: string;
  vehicleId: string;
  messageType: CommunicationType;
  content: string;
  channel: CommunicationChannel;
  status: CommunicationStatus;
  timestamp: Date;
  priority: number;
  responseRequired: boolean;
  automatedResponse: boolean;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  preferences: CustomerPreferences;
  communicationHistory: CustomerCommunication[];
  vehicles: string[];
  loyaltyLevel: string;
  totalSpent: number;
  satisfactionScore: number;
}

export interface CustomerPreferences {
  preferredChannel: CommunicationChannel;
  reminderFrequency: number;
  communicationTime: string;
  language: string;
  serviceNotifications: boolean;
  marketingOptIn: boolean;
}

export enum CommunicationType {
  MAINTENANCE_REMINDER = 'maintenance_reminder',
  APPOINTMENT_CONFIRMATION = 'appointment_confirmation',
  URGENT_ALERT = 'urgent_alert',
  SERVICE_COMPLETE = 'service_complete',
  FOLLOW_UP = 'follow_up',
  PROMOTIONAL = 'promotional',
  RECALL_NOTICE = 'recall_notice'
}

export enum CommunicationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  VOICE = 'voice',
  PUSH_NOTIFICATION = 'push_notification',
  IN_APP = 'in_app',
  CHAT = 'chat'
}

export enum CommunicationStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  RESPONDED = 'responded',
  FAILED = 'failed',
  PENDING = 'pending'
}

// RCA/CAPA Models
export interface RCAInsight {
  id: string;
  defectPattern: string;
  rootCause: string;
  manufacturingImpact: ManufacturingImpact;
  correctiveAction: CorrectiveAction;
  affectedVehicles: string[];
  severity: number;
  frequency: number;
  costImpact: number;
  timeline: Date;
  status: RCAStatus;
}

export interface ManufacturingImpact {
  component: string;
  supplier: string;
  productionLine: string;
  batchNumbers: string[];
  estimatedAffectedUnits: number;
  qualityMetric: QualityMetric;
}

export interface CorrectiveAction {
  id: string;
  description: string;
  type: CAPAType;
  priority: number;
  assignedTo: string;
  dueDate: Date;
  status: string;
  effectiveness: number;
  implementationCost: number;
}

export interface QualityMetric {
  defectRate: number;
  customerComplaints: number;
  warrantyReturns: number;
  fieldFailures: number;
}

export enum CAPAType {
  IMMEDIATE = 'immediate',
  CORRECTIVE = 'corrective',
  PREVENTIVE = 'preventive',
  DESIGN_CHANGE = 'design_change',
  PROCESS_IMPROVEMENT = 'process_improvement'
}

export enum RCAStatus {
  IDENTIFIED = 'identified',
  INVESTIGATING = 'investigating',
  ACTION_PLANNED = 'action_planned',
  IMPLEMENTING = 'implementing',
  COMPLETED = 'completed',
  VERIFIED = 'verified'
}

// UEBA Security Models
export interface UEBAEvent {
  id: string;
  timestamp: Date;
  anomalyType: AnomalyType;
  severity: SecuritySeverity;
  entityId: string;
  entityType: EntityType;
  description: string;
  riskScore: number;
  actionTaken: SecurityAction;
  investigationStatus: string;
  falsePositive: boolean;
  mitigationSteps: string[];
}

export interface SecurityPattern {
  id: string;
  name: string;
  description: string;
  rules: SecurityRule[];
  threshold: number;
  enabled: boolean;
  lastUpdated: Date;
}

export interface SecurityRule {
  condition: string;
  operator: string;
  value: any;
  weight: number;
}

export enum AnomalyType {
  DATA_ACCESS = 'data_access',
  UNUSUAL_BEHAVIOR = 'unusual_behavior',
  PRIVILEGE_ESCALATION = 'privilege_escalation',
  DATA_EXFILTRATION = 'data_exfiltration',
  SYSTEM_COMPROMISE = 'system_compromise',
  UNAUTHORIZED_ACCESS = 'unauthorized_access'
}

export enum EntityType {
  USER = 'user',
  DEVICE = 'device',
  APPLICATION = 'application',
  SYSTEM = 'system'
}

export enum SecuritySeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum SecurityAction {
  MONITOR = 'monitor',
  ALERT = 'alert',
  BLOCK = 'block',
  QUARANTINE = 'quarantine',
  INVESTIGATE = 'investigate'
}

// Predictive Analytics Models
export interface PredictiveModel {
  id: string;
  name: string;
  type: ModelType;
  accuracy: number;
  lastTrained: Date;
  version: string;
  parameters: Record<string, any>;
  performance: ModelPerformance;
}

export interface ModelPerformance {
  precision: number;
  recall: number;
  f1Score: number;
  falsePositiveRate: number;
  falseNegativeRate: number;
}

export enum ModelType {
  FAILURE_PREDICTION = 'failure_prediction',
  HEALTH_SCORING = 'health_scoring',
  DEMAND_FORECASTING = 'demand_forecasting',
  COST_ESTIMATION = 'cost_estimation'
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  timestamp: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Additional Vehicle Data Interfaces for Telemetry System
export interface VehicleHealth {
  vehicleId: string;
  overallScore: number;
  engineHealth: number;
  brakeHealth: number;
  transmissionHealth: number;
  batteryHealth: number;
  tireHealth: number;
  lastUpdated: Date;
  alertsActive: string[];
}

export interface TelemetryData {
  vehicleId: string;
  timestamp: Date;
  location: {
    latitude: number;
    longitude: number;
  };
  speed: number;
  engineRPM: number;
  fuelLevel: number;
  engineTemperature: number;
  oilPressure: number;
  batteryVoltage: number;
  diagnosticCodes: DiagnosticTroubleCodes;
  sensors: SensorReading[];
}

export interface SensorReading {
  sensorId: string;
  type: string;
  value: number;
  unit: string;
  timestamp: Date;
  status: 'normal' | 'warning' | 'critical';
}

export interface DiagnosticTroubleCodes {
  active: string[];
  pending: string[];
  permanent: string[];
}

// Authentication Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  organizationId?: string;
  profilePicture?: string;
  createdAt: Date;
  lastLogin?: Date;
  isEmailVerified: boolean;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  notifications: NotificationSettings;
  language: string;
  timezone: string;
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  maintenanceAlerts: boolean;
  securityAlerts: boolean;
  performanceReports: boolean;
}

export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  USER = 'user',
  FLEET_MANAGER = 'fleet_manager',
  TECHNICIAN = 'technician',
  CUSTOMER = 'customer',
  ANALYST = 'analyst'
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  organizationId?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  message?: string;
  error?: string;
}