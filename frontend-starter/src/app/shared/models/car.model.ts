export type CarCategory = 'rally' | 'gt' | 'daily';
export type Drivetrain = 'FWD' | 'RWD' | 'AWD';
export type CarStatus = 'pending' | 'approved' | 'rejected';

/** Car returned by the API. */
export interface Car {
  id: string;
  brand: string;
  model: string;
  version?: string;
  yearStart: number;
  yearEnd?: number;
  country: string;
  category: CarCategory;
  power: number;
  torque?: number;
  displacement?: number;
  engine?: string;
  drivetrain: Drivetrain;
  gearbox?: string;
  weight?: number;
  zeroTo100?: number;
  topSpeed?: number;
  description?: string;
  priceNew?: number;
  priceNow?: number;
  photoUrl?: string;
  photoCredit?: string;
  photoLicense?: string;
  photoSource?: string;
  soundUrl?: string;
  status: CarStatus;
  rejectReason?: string;
}

/** Search criteria; an empty value means "no filter". */
export interface CarFilters {
  q: string;
  category: string;
  brand: string;
  country: string;
  drivetrain: string;
  powerMin: string;
  powerMax: string;
  yearMin: string;
  yearMax: string;
  sort: string;
}

export const CATEGORY_LABELS: Record<CarCategory, string> = {
  rally: 'Rallye',
  gt: 'GT',
  daily: 'Daily',
};

export const DRIVETRAIN_LABELS: Record<Drivetrain, string> = {
  FWD: 'Traction',
  RWD: 'Propulsion',
  AWD: '4 roues motrices',
};

export const STATUS_LABELS: Record<CarStatus, string> = {
  pending: 'En attente',
  approved: 'Publiée',
  rejected: 'Refusée',
};
