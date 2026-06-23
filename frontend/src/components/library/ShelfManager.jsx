import React, { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { Plus, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { useShelves, useCreateShelf, useRenameShelf, useDeleteShelf } from '../../api/shelves';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/Tabs';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '../ui/DropdownMenu';
import Modal from '../ui/Modal';
import FormField from '../ui/FormField';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';

const DEFAULT_SHELVES = [
  { id: 'want_to_read', name: 'Want to Read', is_default: true },
  { id: 'reading', name: 'Reading', is_default: true },
  { id: 'finished', name: 'Finished', is_default: true },
];

function ShelfManager({ activeShelf, onShelfChange, children, className }) {
  const { data: shelvesData, isLoading } = useShelves();
  const createShelf = useCreateShelf();
  const renameShelf = useRenameShelf();
  const deleteShelf = useDeleteShelf();

  const [newShelfOpen, setNewShelfOpen] = useState(false);
  const [newShelfName, setNewShelfName] = useState('');
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameName, setRenameName] = useState('');

  const shelves = shelvesData?.data || shelvesData || DEFAULT_SHELVES;
  const allShelves = [
    { id: 'all', name: 'All Books', is_default: true },
    ...DEFAULT_SHELVES.filter((ds) => !shelves.find((s) => s.id === ds.id)),
    ...shelves,
  ];

  const handleCreateShelf = useCallback(() => {
    if (!newShelfName.trim()) return;
    createShelf.mutate({ name: newShelfName.trim() }, {
      onSuccess: () => {
        setNewShelfOpen(false);
        setNewShelfName('');
      },
    });
  }, [newShelfName, createShelf]);

  const handleRenameShelf = useCallback(() => {
    if (!renameName.trim() || !renameTarget) return;
    renameShelf.mutate({ shelfId: renameTarget.id, name: renameName.trim() }, {
      onSuccess: () => {
        setRenameOpen(false);
        setRenameTarget(null);
        setRenameName('');
      },
    });
  }, [renameName, renameTarget, renameShelf]);

  const handleDeleteShelf = useCallback(
    (shelf) => {
      deleteShelf.mutate(shelf.id);
    },
    [deleteShelf]
  );

  const openRename = useCallback((shelf) => {
    setRenameTarget(shelf);
    setRenameName(shelf.name);
    setRenameOpen(true);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner size="md" />
      </div>
    );
  }

  return (
    <div className={className}>
      <Tabs value={activeShelf || 'all'} onValueChange={onShelfChange}>
        <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar">
          <TabsList className="flex-1 min-w-0">
            {allShelves.map((shelf) => (
              <div key={shelf.id} className="relative inline-flex items-center group">
                <TabsTrigger value={shelf.id}>
                  {shelf.name}
                </TabsTrigger>
                {!shelf.is_default && shelf.id !== 'all' && (
                  <DropdownMenu>
                    <DropdownMenuTrigger className="opacity-0 group-hover:opacity-100 motion-safe:transition-opacity p-1 text-foreground-muted hover:text-foreground">
                      <MoreVertical size={14} aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onSelect={() => openRename(shelf)}>
                        <Pencil size={14} aria-hidden="true" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => handleDeleteShelf(shelf)}>
                        <Trash2 size={14} aria-hidden="true" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            ))}
          </TabsList>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setNewShelfOpen(true)}
            className="shrink-0"
          >
            <Plus size={16} aria-hidden="true" className="mr-1" />
            New Shelf
          </Button>
        </div>

        {allShelves.map((shelf) => (
          <TabsContent key={shelf.id} value={shelf.id}>
            {children}
          </TabsContent>
        ))}
      </Tabs>

      <Modal
        open={newShelfOpen}
        onOpenChange={setNewShelfOpen}
        title="Create New Shelf"
      >
        <div className="mt-4">
          <FormField
            id="new-shelf-name"
            label="Shelf Name"
            value={newShelfName}
            onChange={(e) => setNewShelfName(e.target.value)}
            placeholder="e.g. Favorites"
            required
          />
          <div className="flex items-center gap-3 mt-6">
            <Button
              variant="primary"
              onClick={handleCreateShelf}
              disabled={createShelf.isPending || !newShelfName.trim()}
            >
              {createShelf.isPending ? 'Creating…' : 'Create'}
            </Button>
            <Button variant="ghost" onClick={() => setNewShelfOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={renameOpen}
        onOpenChange={setRenameOpen}
        title="Rename Shelf"
      >
        <div className="mt-4">
          <FormField
            id="rename-shelf-name"
            label="New Name"
            value={renameName}
            onChange={(e) => setRenameName(e.target.value)}
            required
          />
          <div className="flex items-center gap-3 mt-6">
            <Button
              variant="primary"
              onClick={handleRenameShelf}
              disabled={renameShelf.isPending || !renameName.trim()}
            >
              {renameShelf.isPending ? 'Saving…' : 'Save'}
            </Button>
            <Button variant="ghost" onClick={() => setRenameOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

ShelfManager.propTypes = {
  activeShelf: PropTypes.string,
  onShelfChange: PropTypes.func,
  children: PropTypes.node,
  className: PropTypes.string,
};

export default ShelfManager;
