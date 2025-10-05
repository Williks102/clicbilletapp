
export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  requestResourceData?: any;
};

export class FirestorePermissionError extends Error {
  public readonly context: SecurityRuleContext;
  public readonly cause: any;

  constructor(context: SecurityRuleContext, cause?: any) {
    const message = `Firestore Permission Denied: The following request was denied by Firestore Security Rules:\n${JSON.stringify(context, null, 2)}`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;
    this.cause = cause;

    // This is to make the error visible in Next.js dev overlay
    // The 'digest' property is a convention used by Next.js.
    (this as any).digest = `FIRESTORE_PERMISSION_ERROR: ${context.operation} on ${context.path}`;
    
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, FirestorePermissionError);
    }
  }
}
