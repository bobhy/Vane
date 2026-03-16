const DEFAULT_LLM_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes

export const register = async () => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { version } = await import('../package.json');
    console.log(`hello world, v ${version}`);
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
    // eval() prevents webpack from statically bundling undici (not in package.json)
    // while still picking it up at runtime when available as a transitive dependency.
    try {
      const undici = await (eval('import("node:undici")') as Promise<any>);
      undici.setGlobalDispatcher(
        new undici.Agent({
          headersTimeout: llmTimeoutMs,
          bodyTimeout: llmTimeoutMs,
        }),
      );
    } catch (err) {
      console.warn('Failed to configure undici timeouts; default timeouts apply:', err);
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
