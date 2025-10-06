# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Backend Authentication Setup (Important)

The backend API routes for user authentication (signup, login) require the Firebase Admin SDK. For this to work, you must set up environment variables.

1.  **Create a `.env.local` file** at the root of your project.
2.  Go to your Firebase Project Settings > Service accounts.
3.  Click "Generate new private key" to download a JSON file.
4.  Copy the values from the downloaded JSON file into your `.env.local` file like this:

    ```bash
    FIREBASE_ADMIN_PROJECT_ID="your-project-id"
    FIREBASE_ADMIN_CLIENT_EMAIL="your-client-email@your-project-id.iam.gserviceaccount.com"
    FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourPrivateKeyHere\n-----END PRIVATE KEY-----\n"
    ```

**Note:** For the `FIREBASE_ADMIN_PRIVATE_KEY`, you must copy the entire key, including the `-----BEGIN...` and `-----END...` parts, and ensure that the `\n` characters are preserved exactly as shown above. Without this file, the signup and login API routes will fail with a "Server configuration error".
