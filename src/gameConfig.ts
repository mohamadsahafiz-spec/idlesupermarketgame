export type DepartmentId = 'produce' | 'bakery' | 'butcher' | 'seafood' | 'clothing' | 'electronics' | 'pharmacy';

export interface DepartmentConfig {
  id: DepartmentId;
  name: string;
  baseCost: number;
  baseIncome: number;
  iconName: 'Apple' | 'Croissant' | 'Beef' | 'Fish' | 'Shirt' | 'Tv' | 'Pill';
  color: string;
}

export interface DepartmentState {
  level: number;
  unlocked: boolean;
}

export interface GameState {
  money: number;
  clickLevel: number;
  departments: Record<string, DepartmentState>;
  lastUpdated: number;
}

export const DEPARTMENTS: DepartmentConfig[] = [
  { id: 'produce', name: 'Produce', baseCost: 10, baseIncome: 1, iconName: 'Apple', color: 'bg-green-500 text-green-50' },
  { id: 'bakery', name: 'Bakery', baseCost: 150, baseIncome: 12, iconName: 'Croissant', color: 'bg-yellow-600 text-yellow-50' },
  { id: 'butcher', name: 'Butcher', baseCost: 1200, baseIncome: 85, iconName: 'Beef', color: 'bg-red-500 text-red-50' },
  { id: 'seafood', name: 'Seafood', baseCost: 15000, baseIncome: 720, iconName: 'Fish', color: 'bg-blue-500 text-blue-50' },
  { id: 'clothing', name: 'Clothing', baseCost: 200000, baseIncome: 6500, iconName: 'Shirt', color: 'bg-purple-500 text-purple-50' },
  { id: 'electronics', name: 'Electronics', baseCost: 2500000, baseIncome: 55000, iconName: 'Tv', color: 'bg-gray-700 text-gray-50' },
  { id: 'pharmacy', name: 'Pharmacy', baseCost: 50000000, baseIncome: 800000, iconName: 'Pill', color: 'bg-teal-500 text-teal-50' },
];

export const INITIAL_STATE: GameState = {
  money: 0,
  clickLevel: 1,
  departments: DEPARTMENTS.reduce((acc, dep) => {
    acc[dep.id] = { level: 0, unlocked: false };
    return acc;
  }, {} as Record<string, DepartmentState>),
  lastUpdated: Date.now(),
};

export const COST_MULTIPLIER = 1.15;
export const CLICK_BASE_COST = 25;
