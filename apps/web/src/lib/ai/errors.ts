export class AiError extends Error {
  constructor(
    message: string,
    public readonly code: "NEEDS_CREDENTIALS" | "UNAVAILABLE" | "INVALID" | "QUOTA" = "UNAVAILABLE",
  ) {
    super(message);
    this.name = "AiError";
  }
}
