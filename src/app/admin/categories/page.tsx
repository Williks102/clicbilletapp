
"use client";

import * as React from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getCategories, addCategory, deleteCategory } from '@/services/categoryService';
import type { EventCategory } from '@/lib/types';
import { selectableIcons, getIconComponentByName } from '@/lib/iconMap';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, Palette, Loader2, Shapes, AlertTriangle } from 'lucide-react';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const NO_ICON_VALUE = "NO_ICON_SELECTED";

const categoryFormSchema = z.object({
  name: z.string().min(2, { message: "Category name must be at least 2 characters." }),
  iconName: z.string().optional(),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = React.useState<EventCategory[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      iconName: NO_ICON_VALUE, // Default to "No Icon"
    },
  });

  React.useEffect(() => {
    const fetchInitialCategories = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const fetchedCategories = await getCategories();
        setCategories(fetchedCategories);
      } catch (err) {
        console.error(err);
        setError("Failed to load categories. Please try again.");
        toast({ title: "Error", description: "Could not load categories.", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialCategories();
  }, [toast]);

  const handleAddCategory = async (values: CategoryFormValues) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const newCategoryData: Omit<EventCategory, 'id'> = {
        name: values.name,
        iconName: values.iconName === NO_ICON_VALUE ? undefined : values.iconName,
      };
      const addedCategory = await addCategory(newCategoryData);
      setCategories(prev => [...prev, addedCategory].sort((a, b) => a.name.localeCompare(b.name)));
      toast({
        title: "Category Added",
        description: `"${values.name}" has been successfully added.`,
      });
      form.reset({ name: "", iconName: NO_ICON_VALUE });
    } catch (err) {
      console.error(err);
      setError(`Failed to add category "${values.name}". Please try again.`);
      toast({ title: "Error", description: `Could not add category "${values.name}".`, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async (category: EventCategory) => {
    setIsSubmitting(true); // Use isSubmitting to disable delete buttons during any operation
    setError(null);
    try {
      await deleteCategory(category.id);
      setCategories(prev => prev.filter(cat => cat.id !== category.id));
      toast({
        title: "Category Deleted",
        description: `Category "${category.name}" has been deleted.`,
        variant: "default"
      });
    } catch (err) {
      console.error(err);
      setError(`Failed to delete category "${category.name}". Please try again.`);
      toast({
        title: "Error",
        description: `Could not delete category "${category.name}". It might be in use.`,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl md:text-3xl flex items-center">
            <Shapes className="mr-3 h-7 w-7 text-primary" /> Manage Event Categories
          </CardTitle>
          <CardDescription>Add, view, or remove event categories available on the platform.</CardDescription>
        </CardHeader>
      </Card>

      {error && (
        <div className="bg-destructive/10 p-4 rounded-md border border-destructive text-destructive flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2"/>
            <p>{error}</p>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1 sticky top-24">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center"><PlusCircle className="mr-2 h-5 w-5 text-primary" /> Add New Category</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleAddCategory)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Workshops" {...field} disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="iconName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Icon (Optional)</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || NO_ICON_VALUE} disabled={isSubmitting}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select an icon" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value={NO_ICON_VALUE}>No Icon</SelectItem>
                            {selectableIcons.map(icon => {
                              const IconComp = icon.component;
                              return (
                                <SelectItem key={icon.name} value={icon.name}>
                                  <div className="flex items-center">
                                    <IconComp className="mr-2 h-4 w-4 text-muted-foreground" />
                                    {icon.name}
                                  </div>
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                        <FormDescription>Choose a representative icon.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={isSubmitting || isLoading}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                    Add Category
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Existing Categories</CardTitle>
              <CardDescription>List of all current event categories.</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                  <p className="ml-4 text-muted-foreground">Loading categories...</p>
                </div>
              ) : categories.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Icon</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => {
                      const IconComponent = getIconComponentByName(category.iconName);
                      return (
                        <TableRow key={category.id}>
                          <TableCell>
                            {IconComponent ? <IconComponent className="h-5 w-5 text-muted-foreground" /> : <Shapes className="h-5 w-5 text-muted-foreground/50" />}
                          </TableCell>
                          <TableCell className="font-medium">{category.name}</TableCell>
                          <TableCell className="text-right">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" disabled={isSubmitting}>
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the category "{category.name}".
                                    Events using this category might need to be updated.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteCategory(category)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    disabled={isSubmitting}
                                  >
                                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Delete"}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Palette className="mx-auto h-12 w-12 mb-4" />
                  <p>No categories found. Add your first category using the form.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

