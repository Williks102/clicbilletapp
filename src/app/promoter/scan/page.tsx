
"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ScanLine, Camera, Ticket, UserCircle, CheckCircle, XCircle, AlertTriangle, Loader2, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface MockScannedTicket {
  id: string;
  eventName: string;
  ticketType: string;
  attendeeName: string;
  status: 'valid' | 'invalid' | 'already_scanned';
  scanTime?: string;
}

export default function PromoterScanPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scannedTicket, setScannedTicket] = useState<MockScannedTicket | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast({
          variant: 'destructive',
          title: 'Camera Access Not Supported',
          description: 'Your browser does not support camera access. Please use a different browser or device.',
        });
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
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

    if (isScanning) {
        getCameraPermission();
    } else {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
    }
    
    // Cleanup function
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isScanning, toast]);

  const handleStartScanning = () => {
    setIsScanning(true);
    setScannedTicket(null); // Clear previous scan
    // Mock scanning process
    toast({ title: "Scanning Started", description: "Point camera at a QR code." });
    setTimeout(() => {
        if(!isScanning) return; // if stopped while timeout
        const mockData: MockScannedTicket[] = [
            { id: 'TICKET123', eventName: 'Summer Music Fest', ticketType: 'VIP', attendeeName: 'John Doe', status: 'valid', scanTime: new Date().toLocaleTimeString() },
            { id: 'TICKET456', eventName: 'Summer Music Fest', ticketType: 'Standard', attendeeName: 'Jane Smith', status: 'already_scanned', scanTime: new Date().toLocaleTimeString() },
            { id: 'TICKET789', eventName: 'Indie Film Showcase', ticketType: 'Early Bird', attendeeName: 'Alex Johnson', status: 'invalid', scanTime: new Date().toLocaleTimeString() },
        ];
        setScannedTicket(mockData[Math.floor(Math.random() * mockData.length)]);
    }, 3000); // Simulate scan after 3 seconds
  };

  const handleStopScanning = () => {
    setIsScanning(false);
    toast({ title: "Scanning Stopped"});
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-3xl flex items-center">
            <QrCode className="mr-3 h-8 w-8 text-primary" />
            Ticket Scanner
          </CardTitle>
          <CardDescription>
            Efficiently validate tickets for your event using your device's camera.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-6">
          
          {hasCameraPermission === null && !isScanning && (
            <Alert className="w-full max-w-md">
              <Camera className="h-5 w-5" />
              <AlertTitle>Camera Check</AlertTitle>
              <AlertDescription>
                Click "Start Scanning" to activate the camera. Permissions may be requested.
              </AlertDescription>
            </Alert>
          )}

          {isScanning && hasCameraPermission === null && (
            <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-md w-full max-w-md aspect-video bg-muted">
                <Loader2 className="h-12 w-12 text-primary animate-spin mb-3" />
                <p className="text-muted-foreground">Initializing camera...</p>
            </div>
          )}
           
          {isScanning && hasCameraPermission && (
            <div className="w-full max-w-md p-2 border-4 border-primary rounded-lg shadow-inner bg-background relative">
              <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted playsInline />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-3/4 h-3/4 border-2 border-dashed border-background/50 rounded-lg opacity-75"></div>
              </div>
              <p className="text-center text-sm text-muted-foreground mt-2">Align QR code within the frame.</p>
            </div>
          )}

          {isScanning && hasCameraPermission === false && (
            <Alert variant="destructive" className="w-full max-w-md">
              <AlertTriangle className="h-5 w-5" />
              <AlertTitle>Camera Access Denied</AlertTitle>
              <AlertDescription>
                Unable to access camera. Please check permissions in your browser settings and ensure no other app is using the camera.
              </AlertDescription>
            </Alert>
          )}
          
          <div className="flex space-x-4">
            {!isScanning ? (
                <Button onClick={handleStartScanning} size="lg">
                    <ScanLine className="mr-2 h-5 w-5"/> Start Scanning
                </Button>
            ) : (
                <Button onClick={handleStopScanning} variant="outline" size="lg">
                    <XCircle className="mr-2 h-5 w-5"/> Stop Scanning
                </Button>
            )}
          </div>
          
          {scannedTicket && isScanning && (
            <Card className="w-full max-w-md shadow-md mt-4">
                <CardHeader>
                    <CardTitle className="flex items-center">
                        {scannedTicket.status === 'valid' && <CheckCircle className="mr-2 h-6 w-6 text-green-500" />}
                        {scannedTicket.status === 'invalid' && <XCircle className="mr-2 h-6 w-6 text-red-500" />}
                        {scannedTicket.status === 'already_scanned' && <AlertTriangle className="mr-2 h-6 w-6 text-yellow-500" />}
                        Scan Result
                    </CardTitle>
                    <CardDescription>Details of the scanned ticket.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Status:</span>
                        <Badge 
                            variant={scannedTicket.status === 'valid' ? 'default' : (scannedTicket.status === 'invalid' ? 'destructive' : 'secondary')}
                            className={scannedTicket.status === 'valid' ? 'bg-green-500/20 text-green-700 border-green-500' : (scannedTicket.status === 'invalid' ? 'bg-red-500/20 text-red-700 border-red-500' : 'bg-yellow-500/20 text-yellow-700 border-yellow-500')}
                        >
                            {scannedTicket.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                    </div>
                    <Separator />
                    <p><span className="font-semibold text-foreground">Ticket ID:</span> {scannedTicket.id}</p>
                    <p><span className="font-semibold text-foreground">Event:</span> {scannedTicket.eventName}</p>
                    <p><span className="font-semibold text-foreground">Type:</span> {scannedTicket.ticketType}</p>
                    <p><span className="font-semibold text-foreground">Attendee:</span> {scannedTicket.attendeeName}</p>
                    {scannedTicket.scanTime && <p><span className="font-semibold text-foreground">Scanned At:</span> {scannedTicket.scanTime}</p>}
                </CardContent>
            </Card>
          )}
          
          <p className="text-xs text-muted-foreground mt-4">
            Note: QR code scanning functionality is currently a mock demonstration.
          </p>

        </CardContent>
         <CardFooter className="border-t pt-6">
            <Button asChild variant="outline" className="w-full">
                <Link href="/promoter">Back to Dashboard</Link>
            </Button>
          </CardFooter>
      </Card>
    </div>
  );
}
