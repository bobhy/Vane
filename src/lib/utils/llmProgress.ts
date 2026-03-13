import SessionManager from '@/lib/session';
import { StreamTextOutput } from '@/lib/models/types';

/**
 * Wraps an LLM stream and emits a periodic progress event while waiting for
 * the model to respond. Does nothing when `enabled` is false.
 */
export async function* withLLMProgress(
  stream: AsyncGenerator<StreamTextOutput>,
  session: SessionManager,
  enabled: boolean,
): AsyncGenerator<StreamTextOutput> {
  if (!enabled) {
    yield* stream;
    return;
  }

  let minutesElapsed = 0;
  const interval = setInterval(() => {
    minutesElapsed++;
    session.emit('data', {
      type: 'progress',
      message: `Waiting for LLM (${minutesElapsed} minute${minutesElapsed !== 1 ? 's' : ''})`,
    });
  }, 60_000);

  try {
    yield* stream;
  } finally {
    clearInterval(interval);
  }
}
