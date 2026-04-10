import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storesApi } from '../../services/api';
import { Store, PaginationParams } from '../../types';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import FilterBar from '../../components/FilterBar';
import Modal from '../../components/Modal';
import StarRating from '../../components/StarRating';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

interface CreateStoreForm {
  name: string;
  email: string;
  address?: string;
  ownerName: string;
  ownerEmail: string;
  ownerPassword: string;
}

export default function AdminStores() {
  const queryClient = useQueryClient();
  const [params, setParams] = useState<PaginationParams>({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'DESC' });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['stores', params],
    queryFn: () => storesApi.getAll(params).then((res) => res.data),
  });

  const createMutation = useMutation({
    mutationFn: storesApi.create,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['stores'] }); setIsModalOpen(false); toast.success('Store created successfully'); reset(); },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string | string[] } } };
      const message = err.response?.data?.message;
      toast.error(Array.isArray(message) ? message[0] : message || 'Failed to create store');
    },
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateStoreForm>();

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: (store: Store) => <span className="truncate max-w-xs block">{store.address || '-'}</span> },
    {
      key: 'rating', label: 'Rating',
      render: (store: Store) => (
        <div className="flex items-center gap-2">
          <StarRating rating={Math.round(store.averageRating || 0)} readonly size="sm" />
          <span>({(store.averageRating || 0).toFixed(1)})</span>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Stores</h1>
        <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">Add Store</button>
      </div>
      <FilterBar
        filters={params}
        onFilterChange={(key, value) => setParams((prev) => ({ ...prev, [key]: value, page: 1 }))}
        onClear={() => setParams({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'DESC' })}
      />
      <div className="bg-white rounded-lg shadow">
        <DataTable
          columns={columns} data={data?.data || []}
          sortBy={params.sortBy} sortOrder={params.sortOrder}
          onSort={(key) => setParams((prev) => ({ ...prev, sortBy: key, sortOrder: prev.sortBy === key && prev.sortOrder === 'ASC' ? 'DESC' : 'ASC' }))}
          isLoading={isLoading}
        />
        {data?.meta && <Pagination currentPage={data.meta.page} totalPages={data.meta.totalPages} onPageChange={(page) => setParams((prev) => ({ ...prev, page }))} />}
      </div>
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); reset(); }} title="Add New Store">
        <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
          <h3 className="font-medium text-gray-900">Store Information</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700">Store Name</label>
            <input type="text" {...register('name', { required: 'Store name is required', minLength: { value: 20, message: 'Min 20 characters' }, maxLength: { value: 60, message: 'Max 60 characters' } })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Store Email</label>
            <input type="email" {...register('email', { required: 'Store email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Store Address</label>
            <textarea {...register('address', { maxLength: { value: 400, message: 'Max 400 characters' } })} rows={2} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.address && <p className="text-sm text-red-600">{errors.address.message}</p>}
          </div>
          <h3 className="font-medium text-gray-900 pt-2">Owner Information</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700">Owner Name</label>
            <input type="text" {...register('ownerName', { required: 'Owner name is required', minLength: { value: 20, message: 'Min 20 characters' }, maxLength: { value: 60, message: 'Max 60 characters' } })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.ownerName && <p className="text-sm text-red-600">{errors.ownerName.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Owner Email</label>
            <input type="email" {...register('ownerEmail', { required: 'Owner email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.ownerEmail && <p className="text-sm text-red-600">{errors.ownerEmail.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Owner Password</label>
            <input type="password" {...register('ownerPassword', { required: 'Owner password is required', minLength: { value: 8, message: 'Min 8 characters' }, maxLength: { value: 16, message: 'Max 16 characters' }, pattern: { value: /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/, message: 'Must contain uppercase and special character' } })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.ownerPassword && <p className="text-sm text-red-600">{errors.ownerPassword.message}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setIsModalOpen(false); reset(); }} className="px-4 py-2 border rounded-md hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
