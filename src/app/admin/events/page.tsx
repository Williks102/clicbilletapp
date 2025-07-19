
"use client";

import * as React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from '@/hooks/useAuth';
import type { Event as EventType } from '@/lib/types';
import { CalendarDays, Loader2, Edit, Trash2, Eye, AlertTriangle } from "lucide-react";

async function fetchAdminEvents(token: string): Promise<EventType[]> {
    const response = await fetch('/api/admin/events', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
        throw new Error('Failed to fetch events');
    }
    return response.json();
}

async function updateEventStatus(token: string, eventId: string, isPublished: boolean): Promise<void> {
    const response = await fetch(`/api/admin/events/${eventId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isPublished })
    });
    if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update event status');
    }
}

async function deleteAdminEvent(token: string, eventId: string): Promise<void> {
    const response = await fetch(`/api/admin/events/${eventId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete event');
    }
}


export default function AdminEventsPage() {
    const { firebaseUser, loading: authLoading } = useAuth();
    const { toast } = useToast();
    const [events, setEvents] = React.useState<EventType[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (authLoading) return;
        if (!firebaseUser) {
            setIsLoading(false);
            setError("You must be logged in to view this page.");
            return;
        }

        const loadEvents = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const token = await firebaseUser.getIdToken();
                const fetchedEvents = await fetchAdminEvents(token);
                setEvents(fetchedEvents.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            } catch (err) {
                console.error(err);
                setError("Could not load events. Please try again later.");
                toast({ title: "Error", description: "Failed to fetch event data.", variant: "destructive" });
            } finally {
                setIsLoading(false);
            }
        };

        loadEvents();
    }, [firebaseUser, authLoading, toast]);
    
    const handleStatusChange = async (eventId: string, currentStatus: boolean) => {
        if (!firebaseUser) return;
        
        const originalEvents = [...events];
        const newStatus = !currentStatus;

        // Optimistically update UI
        setEvents(prev => prev.map(e => e.id === eventId ? { ...e, isPublished: newStatus } : e));

        try {
            const token = await firebaseUser.getIdToken();
            await updateEventStatus(token, eventId, newStatus);
            toast({
                title: "Status Updated",
                description: `Event has been ${newStatus ? 'published' : 'unpublished'}.`,
            });
        } catch (err: any) {
            console.error(err);
            toast({ title: "Update Failed", description: err.message || "Could not update event status.", variant: "destructive" });
            setEvents(originalEvents); // Revert on failure
        }
    };

    const handleDelete = async (eventId: string, eventName: string) => {
        if (!firebaseUser) return;
        try {
            const token = await firebaseUser.getIdToken();
            await deleteAdminEvent(token, eventId);
            setEvents(prev => prev.filter(e => e.id !== eventId));
            toast({
                title: "Event Deleted",
                description: `Event "${eventName}" has been permanently deleted.`,
            });
        } catch (err: any) {
            console.error(err);
            toast({ title: "Delete Failed", description: err.message || "Could not delete the event.", variant: "destructive" });
        }
    }


    return (
        <div className="space-y-6">
            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="flex items-center text-2xl">
                        <CalendarDays className="mr-3 h-6 w-6 text-primary" />
                        Event Management
                    </CardTitle>
                    <CardDescription>
                        Oversee all events listed on the platform, manage details, and view statuses.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading || authLoading ? (
                        <div className="flex justify-center items-center py-12">
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                            <p className="ml-4 text-muted-foreground">Loading all events...</p>
                        </div>
                    ) : error ? (
                         <div className="bg-destructive/10 p-4 rounded-md border border-destructive text-destructive flex items-center">
                            <AlertTriangle className="h-5 w-5 mr-2"/>
                            <p>{error}</p>
                        </div>
                    ) : events.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                          <CalendarDays className="mx-auto h-12 w-12 mb-4" />
                          <p>No events found on the platform yet.</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Event Name</TableHead>
                                    <TableHead>Promoter</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead className="text-center">Published</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {events.map((event) => (
                                    <TableRow key={event.id}>
                                        <TableCell className="font-medium">{event.name}</TableCell>
                                        <TableCell className="text-muted-foreground">{event.promoterName || 'N/A'}</TableCell>
                                        <TableCell>{new Date(event.date).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-center">
                                            <div className="flex flex-col items-center">
                                                <Switch
                                                    checked={event.isPublished}
                                                    onCheckedChange={() => handleStatusChange(event.id, event.isPublished || false)}
                                                    aria-label={`Publish status for ${event.name}`}
                                                />
                                                <Badge variant={event.isPublished ? 'default' : 'secondary'} className={`mt-1 text-xs ${event.isPublished ? 'bg-green-100 text-green-800' : ''}`}>
                                                    {event.isPublished ? 'Yes' : 'No'}
                                                </Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right space-x-1">
                                            <Button variant="ghost" size="icon" asChild>
                                                <Link href={`/events/${event.slug || event.id}`} target="_blank"><Eye className="h-4 w-4" /></Link>
                                            </Button>
                                            <Button variant="ghost" size="icon" asChild>
                                                <Link href={`/promoter/events/${event.slug || event.id}/edit`}><Edit className="h-4 w-4" /></Link>
                                            </Button>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This action is permanent and will delete the event "{event.name}" and all its data.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction
                                                            onClick={() => handleDelete(event.id, event.name)}
                                                            className="bg-destructive hover:bg-destructive/90"
                                                        >
                                                            Delete Event
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
