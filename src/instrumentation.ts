const DEFAULT_LLM_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes

export const register = async () => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Config must be initialized before reading settings.
    const { default: configManager } = await import('./lib/config/index');

    const timeoutSeconds = parseInt(
      configManager.getConfig('search.llmTimeoutSeconds', '600'),
      10,
    );
    const llmTimeoutMs =
      Number.isFinite(timeoutSeconds) && timeoutSeconds > 0
        ? timeoutSeconds * 1000
        : DEFAULT_LLM_TIMEOUT_MS;

    // Extend undici (Node.js native fetch) timeouts for slow local LLM servers.
    // The default headersTimeout (~300s) can fire before a local model finishes
    // loading and sends its first response header.
    try {
      const { setGlobalDispatcher, Agent } = await import('undici');
      setGlobalDispatcher(
        new Agent({
          headersTimeout: llmTimeoutMs,
          bodyTimeout: llmTimeoutMs,
        }),
      );
    } catch {
      // undici not available as a standalone package; native fetch defaults apply
    }

    try {
      console.log('Running database migrations...');
      await import('./lib/db/migrate');
      console.log('Database migrations completed successfully');
    } catch (error) {
      console.error('Failed to run database migrations:', error);
    }
  }
};
