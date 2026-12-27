export type Job = 'agents' | 'payments' | 'vpn';

export const jobs: Job[] = ['agents', 'payments', 'vpn'];

export const duration: Record<Job, number> = {
  agents: 4400,
  payments: 5350,
  vpn: 6050,
};

export type State = {
  tasks: Record<Job, { phase: 'idle' | 'running' | 'done'; started: number; run: number }>;
};

type Task = State['tasks'][Job];

type Event =
  | { type: 'start'; job: Job; now: number }
  | { type: 'all'; now: number }
  | { type: 'tick'; now: number }
  | { type: 'reset' };

export function initialState(): State {
  return {
    tasks: {
      agents: { phase: 'idle', started: 0, run: 0 },
      payments: { phase: 'idle', started: 0, run: 0 },
      vpn: { phase: 'idle', started: 0, run: 0 },
    },
  };
}

function begin(task: Task, now: number): Task {
  if (task.phase === 'running') return task;
  return { phase: 'running', started: now, run: task.run + 1 };
}

export function reducer(state: State, event: Event): State {
  switch (event.type) {
    case 'start': {
      const next = begin(state.tasks[event.job], event.now);
      if (next === state.tasks[event.job]) return state;
      return { tasks: { ...state.tasks, [event.job]: next } };
    }
    case 'all': {
      const tasks = { ...state.tasks };
      let changed = false;
      for (const job of jobs) {
        const next = begin(state.tasks[job], event.now);
        if (next === state.tasks[job]) continue;
        tasks[job] = next;
        changed = true;
      }
      return changed ? { tasks } : state;
    }
    case 'tick': {
      const tasks = { ...state.tasks };
      let changed = false;
      for (const job of jobs) {
        const task = state.tasks[job];
        if (task.phase !== 'running' || event.now - task.started < duration[job]) continue;
        tasks[job] = { phase: 'done', started: task.started, run: task.run };
        changed = true;
      }
      return changed ? { tasks } : state;
    }
    case 'reset':
      return initialState();
  }
}

export function progress(state: State, job: Job, now: number): number {
  const task = state.tasks[job];
  if (task.phase === 'idle') return 0;
  if (task.phase === 'done') return 1;
  const ratio = (now - task.started) / duration[job];
  if (ratio <= 0) return 0;
  if (ratio >= 1) return 1;
  return ratio;
}
