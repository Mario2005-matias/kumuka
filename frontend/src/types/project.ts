<<<<<<< HEAD
export interface Project {
  id: string;
  slug: string;
  titulo: string;
  descricao: string;
  tipo: 'tecnico' | 'criativo';
  link: string;
  competencias: string[];
  createdAt: string;
  updatedAt: string;
}
=======
export interface Project {
  id: string;
  slug: string;
  titulo: string;
  descricao: string;
  tipo: 'tecnico' | 'criativo';
  link: string | null;
  competencias: string[];
  createdAt: string;
  updatedAt: string;
}
>>>>>>> feat/fase-1-aprendizagem
