import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertStoreSchema, type Store, type InsertStore } from "@shared/schema";
import { 
  Plus, 
  Store as StoreIcon, 
  MapPin, 
  Phone, 
  Mail, 
  ExternalLink,
  Edit,
  Trash2,
  BarChart3,
  Users
} from "lucide-react";

export default function Stores() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);

  const { data: stores, isLoading } = useQuery<Store[]>({
    queryKey: ['/api/stores'],
  });

  const createForm = useForm<InsertStore>({
    resolver: zodResolver(insertStoreSchema),
    defaultValues: {
      name: "",
      description: "",
      address: "",
      phone: "",
      email: "",
      googleMapsUrl: "",
      isActive: true,
    },
  });

  const editForm = useForm<InsertStore>({
    resolver: zodResolver(insertStoreSchema),
    defaultValues: {
      name: "",
      description: "",
      address: "",
      phone: "",
      email: "",
      googleMapsUrl: "",
      isActive: true,
    },
  });

  const createStoreMutation = useMutation({
    mutationFn: async (data: InsertStore) => {
      return await apiRequest('/api/stores', {
        method: 'POST',
        body: data
      });
    },
    onSuccess: () => {
      toast({
        title: "Store created successfully",
        description: "The new store has been added to your network.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/stores'] });
      createForm.reset();
      setShowCreateModal(false);
    },
    onError: () => {
      toast({
        title: "Failed to create store",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateStoreMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertStore> }) => {
      return await apiRequest(`/api/stores/${id}`, {
        method: 'PUT',
        body: data
      });
    },
    onSuccess: () => {
      toast({
        title: "Store updated successfully",
        description: "Store information has been saved.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/stores'] });
      setEditingStore(null);
      editForm.reset();
    },
    onError: () => {
      toast({
        title: "Failed to update store",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteStoreMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest(`/api/stores/${id}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      toast({
        title: "Store deleted successfully",
        description: "The store has been removed from your network.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/stores'] });
    },
    onError: () => {
      toast({
        title: "Failed to delete store",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const onCreateSubmit = (data: InsertStore) => {
    createStoreMutation.mutate(data);
  };

  const onEditSubmit = (data: InsertStore) => {
    if (editingStore) {
      updateStoreMutation.mutate({ id: editingStore.id, data });
    }
  };

  const handleEdit = (store: Store) => {
    setEditingStore(store);
    editForm.reset({
      name: store.name,
      description: store.description || "",
      address: store.address || "",
      phone: store.phone || "",
      email: store.email || "",
      googleMapsUrl: store.googleMapsUrl || "",
      isActive: store.isActive,
    });
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this store?")) {
      deleteStoreMutation.mutate(id);
    }
  };

  return (
    <div className="flex h-screen bg-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Store Management" 
          subtitle="Manage your store locations and track performance" 
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header with Create Button */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Store Locations</h2>
                <p className="text-muted-foreground">
                  Manage your physical store locations and their digital catalog integrations.
                </p>
              </div>
              
              <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogTrigger asChild>
                  <Button data-testid="button-create-store">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Store
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Store</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Store Name</Label>
                        <Input
                          {...createForm.register("name")}
                          placeholder="Downtown Branch"
                          data-testid="input-store-name"
                        />
                        {createForm.formState.errors.name && (
                          <p className="text-sm text-destructive mt-1">
                            {createForm.formState.errors.name.message}
                          </p>
                        )}
                      </div>
                      
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          {...createForm.register("email")}
                          type="email"
                          placeholder="store@company.com"
                          data-testid="input-store-email"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          {...createForm.register("phone")}
                          type="tel"
                          placeholder="+1 (555) 123-4567"
                          data-testid="input-store-phone"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="googleMapsUrl">Google Maps URL</Label>
                        <Input
                          {...createForm.register("googleMapsUrl")}
                          placeholder="https://maps.google.com/..."
                          data-testid="input-google-maps"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="address">Address</Label>
                      <Textarea
                        {...createForm.register("address")}
                        placeholder="123 Main St, City, State, ZIP"
                        rows={2}
                        data-testid="textarea-store-address"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        {...createForm.register("description")}
                        placeholder="Brief description of this store location..."
                        rows={3}
                        data-testid="textarea-store-description"
                      />
                    </div>
                    
                    <div className="flex justify-end space-x-3">
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={() => setShowCreateModal(false)}
                        data-testid="button-cancel"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit"
                        disabled={createStoreMutation.isPending}
                        data-testid="button-save-store"
                      >
                        {createStoreMutation.isPending ? "Creating..." : "Create Store"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Store Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <StoreIcon className="h-4 w-4 text-muted-foreground" />
                    <div className="ml-2">
                      <p className="text-sm font-medium text-muted-foreground">Total Stores</p>
                      <p className="text-2xl font-bold">{stores?.length || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    <div className="ml-2">
                      <p className="text-sm font-medium text-muted-foreground">Active Stores</p>
                      <p className="text-2xl font-bold">
                        {stores?.filter(store => store.isActive).length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <div className="ml-2">
                      <p className="text-sm font-medium text-muted-foreground">Total Registrations</p>
                      <p className="text-2xl font-bold">0</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    <div className="ml-2">
                      <p className="text-sm font-medium text-muted-foreground">Avg CTR</p>
                      <p className="text-2xl font-bold">0%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Stores Table */}
            <Card>
              <CardHeader>
                <CardTitle>Store Locations</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">Loading stores...</div>
                ) : stores && stores.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Store Name</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stores.map((store) => (
                        <TableRow key={store.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{store.name}</div>
                              {store.description && (
                                <div className="text-sm text-muted-foreground">
                                  {store.description}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {store.address && (
                                <div className="flex items-center text-sm">
                                  <MapPin className="h-3 w-3 mr-1" />
                                  {store.address}
                                </div>
                              )}
                              {store.googleMapsUrl && (
                                <a 
                                  href={store.googleMapsUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="flex items-center text-sm text-primary hover:underline"
                                >
                                  <ExternalLink className="h-3 w-3 mr-1" />
                                  View on Maps
                                </a>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {store.phone && (
                                <div className="flex items-center text-sm">
                                  <Phone className="h-3 w-3 mr-1" />
                                  {store.phone}
                                </div>
                              )}
                              {store.email && (
                                <div className="flex items-center text-sm">
                                  <Mail className="h-3 w-3 mr-1" />
                                  {store.email}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={store.isActive ? "default" : "secondary"}>
                              {store.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(store)}
                                data-testid={`button-edit-${store.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(store.id)}
                                data-testid={`button-delete-${store.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <StoreIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No stores found</p>
                    <p className="text-sm">Add your first store to get started</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Edit Store Dialog */}
            <Dialog open={editingStore !== null} onOpenChange={(open) => !open && setEditingStore(null)}>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Edit Store</DialogTitle>
                </DialogHeader>
                <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-name">Store Name</Label>
                      <Input
                        {...editForm.register("name")}
                        placeholder="Downtown Branch"
                        data-testid="input-edit-store-name"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="edit-email">Email</Label>
                      <Input
                        {...editForm.register("email")}
                        type="email"
                        placeholder="store@company.com"
                        data-testid="input-edit-store-email"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="edit-phone">Phone</Label>
                      <Input
                        {...editForm.register("phone")}
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        data-testid="input-edit-store-phone"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="edit-googleMapsUrl">Google Maps URL</Label>
                      <Input
                        {...editForm.register("googleMapsUrl")}
                        placeholder="https://maps.google.com/..."
                        data-testid="input-edit-google-maps"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="edit-address">Address</Label>
                    <Textarea
                      {...editForm.register("address")}
                      placeholder="123 Main St, City, State, ZIP"
                      rows={2}
                      data-testid="textarea-edit-store-address"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="edit-description">Description</Label>
                    <Textarea
                      {...editForm.register("description")}
                      placeholder="Brief description of this store location..."
                      rows={3}
                      data-testid="textarea-edit-store-description"
                    />
                  </div>
                  
                  <div className="flex justify-end space-x-3">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setEditingStore(null)}
                      data-testid="button-cancel-edit"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      disabled={updateStoreMutation.isPending}
                      data-testid="button-save-edit"
                    >
                      {updateStoreMutation.isPending ? "Saving..." : "Save Changes"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </div>
    </div>
  );
}