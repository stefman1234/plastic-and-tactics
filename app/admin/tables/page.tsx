'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2 } from 'lucide-react';

interface GamingTable {
  id: string;
  name: string;
  size: string | null;
  game_types: string[];
  max_players: number;
  status: 'available' | 'unavailable' | 'maintenance';
  zone: string | null;
}

export default function TablesManagement() {
  const router = useRouter();
  const [tables, setTables] = useState<GamingTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<GamingTable | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    size: '',
    game_types: '',
    max_players: 2,
    status: 'available',
    zone: '',
  });

  useEffect(() => {
    fetchTables();
  }, []);

  async function fetchTables() {
    try {
      const response = await fetch('/api/admin/tables');
      const data = await response.json();
      if (response.ok) {
        setTables(data.tables);
      }
    } catch (error) {
      console.error('Error fetching tables:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(table: GamingTable) {
    setEditingTable(table);
    setFormData({
      name: table.name,
      size: table.size || '',
      game_types: table.game_types.join(', '),
      max_players: table.max_players,
      status: table.status,
      zone: table.zone || '',
    });
    setIsDialogOpen(true);
  }

  function handleAdd() {
    setEditingTable(null);
    setFormData({
      name: '',
      size: '',
      game_types: '',
      max_players: 2,
      status: 'available',
      zone: '',
    });
    setIsDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const gameTypesArray = formData.game_types
      .split(',')
      .map(t => t.trim())
      .filter(t => t);

    const tableData = {
      name: formData.name,
      size: formData.size || null,
      game_types: gameTypesArray,
      max_players: formData.max_players,
      status: formData.status,
      zone: formData.zone || null,
    };

    try {
      const url = editingTable
        ? `/api/admin/tables/${editingTable.id}`
        : '/api/admin/tables';
      const method = editingTable ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tableData),
      });

      if (response.ok) {
        setIsDialogOpen(false);
        fetchTables();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to save table');
      }
    } catch (error) {
      console.error('Error saving table:', error);
      alert('Failed to save table');
    }
  }

  async function handleDelete(table: GamingTable) {
    if (!confirm(`Are you sure you want to delete table "${table.name}"?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/tables/${table.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchTables();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete table');
      }
    } catch (error) {
      console.error('Error deleting table:', error);
      alert('Failed to delete table');
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      available: 'default',
      unavailable: 'secondary',
      maintenance: 'destructive',
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Gaming Tables Management</h1>
          <p className="text-slate-600 mt-1">
            Manage bookable gaming tables for your store
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-2" />
              Add Table
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingTable ? 'Edit Table' : 'Add New Table'}
              </DialogTitle>
              <DialogDescription>
                {editingTable
                  ? 'Update the table information'
                  : 'Add a new gaming table for bookings'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="name">Table Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="e.g., Table 1, Main Gaming Table"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="size">Size</Label>
                  <Input
                    id="size"
                    value={formData.size}
                    onChange={(e) =>
                      setFormData({ ...formData, size: e.target.value })
                    }
                    placeholder="e.g., 6x4 feet, 4x4 feet"
                  />
                </div>

                <div>
                  <Label htmlFor="zone">Zone/Location</Label>
                  <Input
                    id="zone"
                    value={formData.zone}
                    onChange={(e) =>
                      setFormData({ ...formData, zone: e.target.value })
                    }
                    placeholder="e.g., Main Hall, Private Room"
                  />
                </div>

                <div>
                  <Label htmlFor="game_types">
                    Game Types (comma-separated)
                  </Label>
                  <Input
                    id="game_types"
                    value={formData.game_types}
                    onChange={(e) =>
                      setFormData({ ...formData, game_types: e.target.value })
                    }
                    placeholder="e.g., Warhammer 40k, Age of Sigmar"
                  />
                </div>

                <div>
                  <Label htmlFor="max_players">Max Players</Label>
                  <Input
                    id="max_players"
                    type="number"
                    min="1"
                    value={formData.max_players}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        max_players: parseInt(e.target.value),
                      })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="unavailable">Unavailable</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingTable ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead>Game Types</TableHead>
              <TableHead>Max Players</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tables.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  No tables found. Add your first gaming table to get started.
                </TableCell>
              </TableRow>
            ) : (
              tables.map((table) => (
                <TableRow key={table.id}>
                  <TableCell className="font-medium">{table.name}</TableCell>
                  <TableCell>{table.size || '-'}</TableCell>
                  <TableCell>{table.zone || '-'}</TableCell>
                  <TableCell>
                    {table.game_types.length > 0
                      ? table.game_types.join(', ')
                      : '-'}
                  </TableCell>
                  <TableCell>{table.max_players}</TableCell>
                  <TableCell>{getStatusBadge(table.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(table)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(table)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
