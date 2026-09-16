interface CloudflareEnv {
  FINDSCRIBE_KV: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string): Promise<void>;
  };
  ASSETS?: Fetcher;
  WORKER_SELF_REFERENCE?: Fetcher;
}
