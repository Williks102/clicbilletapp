
'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { useToast } from '@/hooks/use-toast';
import { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      console.error('Contextual Firestore Error:', error);

      // This is where you could potentially log to an external service
      // like Sentry, LogRocket, etc. in a real production app.
      
      // For development, we will throw the error to make it visible
      // in the Next.js development overlay.
      if (process.env.NODE_ENV === 'development') {
        // Throwing the error here will cause it to be caught by Next.js's
        // error boundary and displayed on the screen, which is great for debugging.
        throw error;
      } else {
        // In production, you might want to show a generic toast notification
        // and log the detailed error silently.
        toast({
          variant: 'destructive',
          title: 'Permission Denied',
          description: 'You do not have permission to perform this action.',
        });
      }
    };

    errorEmitter.on('permission-error', handlePermissionError);

    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, [toast]);

  return null; // This component does not render anything
}
