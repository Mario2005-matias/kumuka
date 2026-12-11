<<<<<<< HEAD
export type UserRole = 'student';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  createdAt: string;
}
=======
export type UserRole = 'student';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  createdAt: string;
  onboardingCompleted: boolean;
  onboardingStep: number;
}
>>>>>>> feat/fase-1-aprendizagem
