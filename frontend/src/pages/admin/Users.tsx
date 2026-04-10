import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { usersApi } from '../../services/api';
import { User, PaginationParams } from '../../types';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import FilterBar from '../../components/FilterBar';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

interface CreateUserForm {
  name: string;
  email: string;
  password: string;
  address?: string;
  role: string;
}

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const [params, setParams] = useState<PaginationParams>({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'DESC' });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['users', params],
    queryFn: () => usersApi.getAll(params).then((res) => res.data),
  });

  const createMutation = useMutation({
    mutationFn: usersApi.create,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['users'] }); setIsModalOpen(false); toast.success('User created successfully'); reset(); },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string | string[] } } };
      const message = err.response?.data?.message;
      toast.error(Array.isArray(message) ? message[0] : message || 'Failed to create user');
    },
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateUserForm>();

  const handleSort = (key: string) => {
    setParams((prev) => ({ ...prev, sortBy: key, sortOrder: prev.sortBy === key && prev.sortOrder === 'ASC' ? 'DESC' : 'ASC' }));
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: (user: User) => <span className="truncate max-w-xs block">{user.address || '-'}</span> },
    {
      key: 'role', label: 'Role', sortable: true,
      render: (user: User) => (
        <span className={`px-2 py-1 rounded text-xs font-medium ${user.role === 'admin' ? 'bg-red-100 text-red-800' : user.role === 'store_owner' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
          {user.role.replace('_', ' ')}
        </span>
      ),
    },
    { key: 'actions', label: 'Actions', render: (user: User) => <Link to={`/admin/users/${user.id}`} className="text-blue-600 hover:text-blue-800">View Details</Link> },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Users</h1>
        <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">Add User</button>
      </div>
      <FilterBar
        filters={params}
        onFilterChange={(key, value) => setParams((prev) => ({ ...prev, [key]: value, page: 1 }))}
        onClear={() => setParams({ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'DESC' })}
        showRoleFilter
      />
      <div className="bg-white rounded-lg shadow">
        <DataTable columns={columns} data={data?.data || []} sortBy={params.sortBy} sortOrder={params.sortOrder} onSort={handleSort} isLoading={isLoading} />
        {data?.meta && <Pagination currentPage={data.meta.page} totalPages={data.meta.totalPages} onPageChange={(page) => setParams((prev) => ({ ...prev, page }))} />}
      </div>
      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); reset(); }} title="Add New User">
        <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input type="text" {...register('name', { required: 'Name is required', minLength: { value: 20, message: 'Min 20 characters' }, maxLength: { value: 60, message: 'Max 60 characters' } })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input type="password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Min 8 characters' }, maxLength: { value: 16, message: 'Max 16 characters' }, pattern: { value: /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/, message: 'Must contain uppercase and special character' } })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <textarea {...register('address', { maxLength: { value: 400, message: 'Max 400 characters' } })} rows={2} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.address && <p className="text-sm text-red-600">{errors.address.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select {...register('role', { required: 'Role is required' })} className="mt-1 block w-full border rounded-md px-3 py-2">
              <option value="normal_user">Normal User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex justify-end gap-3">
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
