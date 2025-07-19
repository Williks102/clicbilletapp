# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Backend Authentication Setup (Important)

The backend API routes for user authentication (signup, login) require the Firebase Admin SDK. For this to work, you must set up environment variables.

1.  Go to your Firebase Project Settings > Service accounts.
2.  Generate a new private key and get the required credentials.
3.  Set the following environment variables (e.g., in a `.env.local` file at the root of your project):

    ```bash
    FIREBASE_ADMIN_PROJECT_ID="your-project-id"
    FIREBASE_ADMIN_CLIENT_EMAIL="your-client-email@your-project-id.iam.gserviceaccount.com"
    FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourPrivateKeyHere\n-----END PRIVATE KEY-----\n"
    ```

**Note:** For the private key, you must ensure newlines `\n` are correctly formatted in your environment variable. The provided code will handle un-escaping them. Without these variables, the signup and login API routes will fail with a "Server configuration error".
