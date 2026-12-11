<<<<<<< HEAD
export interface Profile {
  userId: string;
  nome: string;
  faixaEtaria: string;
  situacao: string;
  interesses: string[];
  objetivo: string;
  bio: string;
  foto: string | null;
  competencias: string[];
  onboardingCompleted: boolean;
  onboardingStep: number;
  createdAt: string;
}
=======
export interface Profile {
  userId: string;
  nome: string;
  idade: number | null;
  situacao: string;
  localizacao: string;
  interesses: string[];
  objetivo: string;
  bio: string;
  linkedin: string | null;
  portfolio: string | null;
  foto: string | null;
  banner: string | null;
  competencias: string[];
  onboardingCompleted: boolean;
  onboardingStep: number;
  createdAt: string;
}
>>>>>>> feat/fase-1-aprendizagem
