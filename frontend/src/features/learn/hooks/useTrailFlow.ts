<<<<<<< HEAD
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { env } from '@/config/env';
import { api } from '@/lib/api/client';
import type { LearningProgress } from '@/types/progress';
import type { Trail, TrailModule, TrailProgress } from '@/types/trail';
import { useTrailModule } from './useTrails';

type ContentReadInput = { moduleId: string; contentId: string };
type ActivityInput = { moduleId: string; answer: string };
type ModuleInput = { moduleId: string };
type DraftInput = ActivityInput;

function progressPath(userId: string, trailId: string) {
  return `/users/${encodeURIComponent(userId)}/trails/${encodeURIComponent(trailId)}/progress`;
}

function useInvalidateTrailProgress(userId: string, trailId: string) {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['trail-progress', userId, trailId],
      }),
      queryClient.invalidateQueries({ queryKey: ['progress', userId] }),
      queryClient.invalidateQueries({ queryKey: ['trails'] }),
    ]);
  };
}

/**
 * Lê o progresso detalhado do utilizador numa trilha.
 */
export function useTrailProgress(userId: string, trailId: string) {
  return useQuery({
    queryKey: ['trail-progress', userId, trailId],
    enabled: Boolean(userId && trailId),
    queryFn: async (): Promise<TrailProgress | null> => {
      if (env.useMocks && import.meta.env.DEV) {
        const { progressHandler } = await import(
          '@/lib/mocks/handlers/progress.handler'
        );
        return progressHandler.get(userId, trailId);
      }
      const { data } = await api.get<TrailProgress | null>(
        progressPath(userId, trailId),
      );
      return data;
    },
  });
}

/**
 * Acede ao detalhe de um módulo de trilha.
 */
export function useModule(slug: string, moduleId: string) {
  return useTrailModule(slug, moduleId);
}

/**
 * Inicia uma trilha e encaminha o progresso inicial.
 */
export function useStartTrail(userId: string, trail: Trail) {
  const invalidate = useInvalidateTrailProgress(userId, trail.id);

  return useMutation({
    mutationFn: async (): Promise<TrailProgress> => {
      if (env.useMocks && import.meta.env.DEV) {
        const { trailsHandler } = await import(
          '@/lib/mocks/handlers/trails.handler'
        );
        return trailsHandler.start(userId, trail.id);
      }
      const { data } = await api.post<TrailProgress>(
        progressPath(userId, trail.id),
      );
      return data;
    },
    onSuccess: invalidate,
  });
}

/**
 * Guarda que um conteúdo foi lido.
 */
export function useMarkContentRead(userId: string, trail: Trail) {
  const invalidate = useInvalidateTrailProgress(userId, trail.id);

  return useMutation({
    mutationFn: async (input: ContentReadInput): Promise<TrailProgress> => {
      if (env.useMocks && import.meta.env.DEV) {
        const { trailsHandler } = await import(
          '@/lib/mocks/handlers/trails.handler'
        );
        return trailsHandler.markContentRead(
          userId,
          trail.id,
          input.moduleId,
          input.contentId,
        );
      }
      const { data } = await api.post<TrailProgress>(
        `${progressPath(userId, trail.id)}/modules/${encodeURIComponent(input.moduleId)}/read`,
        { contentId: input.contentId },
      );
      return data;
    },
    onSuccess: invalidate,
  });
}

/**
 * Guarda o rascunho de uma actividade no progresso local ou na API.
 */
export function useSaveTrailDraft(userId: string, trail: Trail) {
  const invalidate = useInvalidateTrailProgress(userId, trail.id);

  return useMutation({
    mutationFn: async (input: DraftInput): Promise<TrailProgress> => {
      if (env.useMocks && import.meta.env.DEV) {
        const { trailsHandler } = await import(
          '@/lib/mocks/handlers/trails.handler'
        );
        return trailsHandler.saveDraft(
          userId,
          trail.id,
          input.moduleId,
          input.answer,
        );
      }
      const { data } = await api.put<TrailProgress>(
        `${progressPath(userId, trail.id)}/modules/${encodeURIComponent(input.moduleId)}/draft`,
        { answer: input.answer },
      );
      return data;
    },
    onSuccess: invalidate,
  });
}

/**
 * Submete a actividade do módulo actual.
 */
export function useSubmitTrailActivity(userId: string, trail: Trail) {
  const invalidate = useInvalidateTrailProgress(userId, trail.id);

  return useMutation({
    mutationFn: async (input: ActivityInput): Promise<TrailProgress> => {
      if (env.useMocks && import.meta.env.DEV) {
        const { trailsHandler } = await import(
          '@/lib/mocks/handlers/trails.handler'
        );
        return trailsHandler.submitActivity(
          userId,
          trail.id,
          input.moduleId,
          input.answer,
        );
      }
      const { data } = await api.post<TrailProgress>(
        `${progressPath(userId, trail.id)}/modules/${encodeURIComponent(input.moduleId)}/activities`,
        { answer: input.answer },
      );
      return data;
    },
    onSuccess: invalidate,
  });
}

/**
 * Conclui o módulo actual depois de validar conteúdos e actividade.
 */
export function useCompleteModule(userId: string, trail: Trail) {
  const invalidate = useInvalidateTrailProgress(userId, trail.id);

  return useMutation({
    mutationFn: async (input: ModuleInput): Promise<TrailProgress> => {
      if (env.useMocks && import.meta.env.DEV) {
        const { trailsHandler } = await import(
          '@/lib/mocks/handlers/trails.handler'
        );
        return trailsHandler.completeModule(
          userId,
          trail.id,
          input.moduleId,
        );
      }
      const { data } = await api.post<TrailProgress>(
        `${progressPath(userId, trail.id)}/modules/${encodeURIComponent(input.moduleId)}/complete`,
      );
      return data;
    },
    onSuccess: invalidate,
  });
}

/**
 * Finaliza a trilha e desbloqueia a conquista correspondente.
 */
export function useCompleteTrail(userId: string, trail: Trail) {
  const invalidate = useInvalidateTrailProgress(userId, trail.id);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<TrailProgress> => {
      if (env.useMocks && import.meta.env.DEV) {
        const { progressHandler } = await import(
          '@/lib/mocks/handlers/progress.handler'
        );
        return progressHandler.completeTrail(userId, trail.id);
      }
      const { data } = await api.post<TrailProgress>(
        `${progressPath(userId, trail.id)}/complete`,
      );
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        invalidate(),
        queryClient.invalidateQueries({ queryKey: ['achievements', userId] }),
      ]);
    },
  });
}

export function useTrailProgressList(userId: string) {
  return useQuery({
    queryKey: ['progress', userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<LearningProgress[]> => {
      if (env.useMocks && import.meta.env.DEV) {
        const { progressHandler } = await import(
          '@/lib/mocks/handlers/progress.handler'
        );
        return progressHandler.list(userId);
      }
      const { data } = await api.get<LearningProgress[]>(
        `/users/${encodeURIComponent(userId)}/progress`,
      );
      return data;
    },
  });
}

export function isAccessibleModule(
  trail: Trail,
  progress: TrailProgress | null | undefined,
  moduleId: string,
): boolean {
  const module = trail.modulos.find((item: TrailModule) => item.id === moduleId);
  if (!module) return false;
  if (!progress) return module.ordem === 1;
  if (progress.estado === 'concluido') return true;
  return (
    module.ordem === 1 ||
    progress.modulosConcluidos.includes(
      trail.modulos[module.ordem - 2]?.id ?? '',
    )
  );
}
=======
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, getData, type ApiEnvelope } from '@/lib/api/client';
import type {
  ActivitySubmission,
  Answer,
  BlockProgress,
  ModuleQuizStatus,
  QuizAttempt,
  Trail,
  TrailEnrollment,
  TrailProgress,
} from '@/types/trail';

export interface VideoHeartbeatInput {
  blockId: string;
  /** Current playback position in seconds. */
  position: number;
}

export interface SubmitActivityInput {
  activityId: string;
  answer?: string;
  file?: File;
}

export type Answers = Record<string, Answer>;

const progressKey = (slug: string) => ['trail-progress', slug] as const;

function progressPath(slug: string) {
  return `/me/trails/${encodeURIComponent(slug)}/progress`;
}

/**
 * Detailed, server-computed progress of the student in a trail.
 */
export function useTrailProgress(slug: string) {
  return useQuery({
    queryKey: progressKey(slug),
    enabled: Boolean(slug),
    queryFn: () => getData<TrailProgress>(progressPath(slug)),
  });
}

/**
 * Every trail the student has started.
 */
export function useEnrollments(enabled = true) {
  return useQuery({
    queryKey: ['enrollments'],
    enabled,
    queryFn: () => getData<TrailEnrollment[]>('/me/trails'),
  });
}

function useRefreshProgress(slug: string) {
  const queryClient = useQueryClient();
  return async (progress?: TrailProgress) => {
    if (progress) queryClient.setQueryData(progressKey(slug), progress);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: progressKey(slug) }),
      queryClient.invalidateQueries({ queryKey: ['enrollments'] }),
      queryClient.invalidateQueries({ queryKey: ['recommendations'] }),
    ]);
  };
}

export function useStartTrail(trail: Trail) {
  const refresh = useRefreshProgress(trail.slug);
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<ApiEnvelope<TrailProgress>>(
        `/me/trails/${encodeURIComponent(trail.slug)}/enrollment`,
      );
      return data.data;
    },
    onSuccess: (progress) => refresh(progress),
  });
}

/**
 * Reports video playback. The server only credits segments that were actually played and
 * completes the lesson on its own, so the trail progress is refetched when a video is done.
 */
export function useVideoHeartbeat(slug: string) {
  const queryClient = useQueryClient();
  const refresh = useRefreshProgress(slug);

  return useMutation({
    mutationFn: async ({ blockId, position }: VideoHeartbeatInput) => {
      const { data } = await api.post<ApiEnvelope<BlockProgress & { blockId: string }>>(
        `/me/blocks/${encodeURIComponent(blockId)}/heartbeats`,
        { position },
      );
      return data.data;
    },
    onSuccess: async ({ blockId, ...block }) => {
      const previous = queryClient.getQueryData<TrailProgress>(progressKey(slug));
      const wasComplete = previous?.blocos[blockId]?.concluido ?? false;
      if (previous) {
        queryClient.setQueryData<TrailProgress>(progressKey(slug), {
          ...previous,
          blocos: { ...previous.blocos, [blockId]: block },
        });
      }
      if (block.concluido && !wasComplete) await refresh();
    },
  });
}

/** Completes a lesson that has nothing to watch and no checkpoint. */
export function useMarkLessonRead(slug: string) {
  const refresh = useRefreshProgress(slug);
  return useMutation({
    mutationFn: async (lessonId: string) => {
      await api.post(`/me/lessons/${encodeURIComponent(lessonId)}/read`);
    },
    onSuccess: () => refresh(),
  });
}

/** Grades the end-of-lesson checkpoint; every answer must be right to complete the lesson. */
export function useSubmitCheckpoint(slug: string) {
  const refresh = useRefreshProgress(slug);
  return useMutation({
    mutationFn: async ({ lessonId, answers }: { lessonId: string; answers: Answers }) => {
      const { data } = await api.post<ApiEnvelope<QuizAttempt>>(
        `/me/lessons/${encodeURIComponent(lessonId)}/checkpoint`,
        { answers },
      );
      return data.data;
    },
    onSuccess: async (attempt) => {
      if (attempt.aprovada) await refresh();
    },
  });
}

const quizStatusKey = (moduleId: string) => ['module-quiz', moduleId] as const;

export function useModuleQuizStatus(moduleId: string, enabled = true) {
  return useQuery({
    queryKey: quizStatusKey(moduleId),
    enabled: Boolean(moduleId) && enabled,
    queryFn: () => getData<ModuleQuizStatus>(`/me/modules/${encodeURIComponent(moduleId)}/quiz`),
  });
}

/** Starts a quiz attempt, or resumes the open one, with questions drawn from the bank. */
export function useStartQuiz(moduleId: string) {
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<ApiEnvelope<QuizAttempt>>(
        `/me/modules/${encodeURIComponent(moduleId)}/quiz-attempts`,
      );
      return data.data;
    },
  });
}

export function useSubmitQuiz(slug: string, moduleId: string) {
  const queryClient = useQueryClient();
  const refresh = useRefreshProgress(slug);
  return useMutation({
    mutationFn: async ({ attemptId, answers }: { attemptId: string; answers: Answers }) => {
      const { data } = await api.post<ApiEnvelope<QuizAttempt>>(
        `/me/quiz-attempts/${encodeURIComponent(attemptId)}/submission`,
        { answers },
      );
      return data.data;
    },
    onSuccess: async () => {
      await Promise.all([
        refresh(),
        queryClient.invalidateQueries({ queryKey: quizStatusKey(moduleId) }),
        queryClient.invalidateQueries({ queryKey: ['achievements'] }),
      ]);
    },
  });
}

export function useSaveActivityDraft(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ activityId, answer }: { activityId: string; answer: string }) => {
      const { data } = await api.put<ApiEnvelope<ActivitySubmission>>(
        `/me/activities/${encodeURIComponent(activityId)}/draft`,
        { answer },
      );
      return data.data;
    },
    onSuccess: (submission) => {
      queryClient.setQueryData<TrailProgress>(progressKey(slug), (previous) =>
        previous
          ? {
              ...previous,
              atividades: { ...previous.atividades, [submission.activityId]: submission },
            }
          : previous,
      );
    },
  });
}

export function useSubmitActivity(slug: string) {
  const queryClient = useQueryClient();
  const refresh = useRefreshProgress(slug);

  return useMutation({
    mutationFn: async ({ activityId, answer, file }: SubmitActivityInput) => {
      const url = `/me/activities/${encodeURIComponent(activityId)}/submission`;
      let body: FormData | object;
      if (file) {
        const form = new FormData();
        form.append('file', file);
        if (answer) form.append('answer', answer);
        body = form;
      } else {
        body = { answer };
      }
      const { data } = await api.post<ApiEnvelope<ActivitySubmission>>(url, body);
      return data.data;
    },
    onSuccess: async () => {
      await Promise.all([
        refresh(),
        queryClient.invalidateQueries({ queryKey: ['achievements'] }),
      ]);
    },
  });
}
>>>>>>> feat/fase-1-aprendizagem
