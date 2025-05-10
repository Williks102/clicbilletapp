
"use client";

import * as React from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { MOCK_CATEGORIES } from '@/lib/mockData';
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
import { PlusCircle, Trash2, Palette, Loader2, Shapes } from 'lucide-react';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const categoryFormSchema = z.object({
  name: z.string().min(2, { message: "Category name must be at least 2 characters." }),
  iconName: z.string().optional(), // Icon is optional
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = React.useState<EventCategory[]>(() => [...MOCK_CATEGORIES]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      iconName: "",
    },
  });

  const handleAddCategory = async (values: CategoryFormValues) => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    const newCategoryId = values.name.toLowerCase().replace(/\s+/g, '-') + `-${Date.now()}`;
    const newCategory: EventCategory = {
      id: newCategoryId,
      name: values.name,
      iconName: values.iconName || undefined,
    };

    // Directly mutate MOCK_CATEGORIES for demo purposes
    MOCK_CATEGORIES.push(newCategory);
    setCategories([...MOCK_CATEGORIES]);
    
    toast({
      title: "Category Added",
      description: `"${values.name}" has been successfully added.`,
    });
    form.reset();
    setIsSubmitting(false);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 300));

    const categoryToDelete = MOCK_CATEGORIES.find(cat => cat.id === categoryId);
    const index = MOCK_CATEGORIES.findIndex(cat => cat.id === categoryId);
    if (index > -1) {
      MOCK_CATEGORIES.splice(index, 1);
      setCategories([...MOCK_CATEGORIES]);
      toast({
        title: "Category Deleted",
        description: `Category "${categoryToDelete?.name}" has been deleted.`,
        variant: "default"
      });
    } else {
      toast({
        title: "Error",
        description: "Category not found for deletion.",
        variant: "destructive"
      });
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
                          <Input placeholder="e.g., Workshops" {...field} />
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
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select an icon" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">No Icon</SelectItem>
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
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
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
              {categories.length > 0 ? (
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
                                <Button variant="ghost" size="icon">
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
                                    onClick={() => handleDeleteCategory(category.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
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
