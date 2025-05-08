
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScanLine, Camera } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import React, { useEffect, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';


export default function PromoterScanPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({
          variant: 'destructive',
          title: 'Camera Access Not Supported',
          description: 'Your browser does not support camera access. Please use a different browser.',
        });
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  }, [toast]);


  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <ScanLine className="mr-3 h-6 w-6 text-primary" />
            Scan Tickets
          </CardTitle>
          <CardDescription>
            Use your device camera to scan and validate tickets at the event entrance.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-6">
          {hasCameraPermission === null && (
             <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-md w-full aspect-video bg-muted animate-pulse">
                <Camera className="h-16 w-16 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Requesting camera access...</p>
            </div>
          )}
           
          <div className="w-full max-w-md p-2 border rounded-lg shadow-inner bg-background">
             <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted playsInline />
          </div>


          {hasCameraPermission === false && (
            <Alert variant="destructive" className="w-full max-w-md">
              <Camera className="h-5 w-5" />
              <AlertTitle>Camera Access Required</AlertTitle>
              <AlertDescription>
                Camera access is denied or not available. Please enable camera permissions in your browser settings and refresh the page.
              </AlertDescription>
            </Alert>
          )}
          
          {hasCameraPermission === true && (
            <div className="text-center">
                <p className="text-muted-foreground mb-2">Point your camera at a ticket's QR code.</p>
                <Button>
                    <ScanLine className="mr-2 h-4 w-4"/> Start Scanning
                </Button>
                 <p className="text-xs text-muted-foreground mt-4">Mock scanning functionality. Real scanning is not implemented.</p>
            </div>
          )}

          <div className="pt-6 w-full max-w-md">
             <Button asChild variant="outline" className="w-full">
                <Link href="/promoter">Back to Dashboard</Link>
            </Button>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
