import React from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { usersApi } from '../../services/api';
import toast from 'react-hot-toast';

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function OwnerProfile() {
  const { user } = useAuth();
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<PasswordForm>();
  const newPassword = watch('newPassword');

  const updatePasswordMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) => usersApi.updatePassword(data),
    onSuccess: () => { toast.success('Password updated successfully'); reset(); },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to update password');
    },
  });

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">My Profile</h1>
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Profile Information</h2>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-gray-500">Name</label><p className="text-lg">{user?.name}</p></div>
          <div><label className="block text-sm font-medium text-gray-500">Email</label><p className="text-lg">{user?.email}</p></div>
          <div className="col-span-2"><label className="block text-sm font-medium text-gray-500">Address</label><p className="text-lg">{user?.address || '-'}</p></div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-500">Role</label>
            <span className="px-3 py-1 bg-green-100 text-green-800 rounded text-sm font-medium">Store Owner</span>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Change Password</h2>
        <form onSubmit={handleSubmit((data) => updatePasswordMutation.mutate({ currentPassword: data.currentPassword, newPassword: data.newPassword }))} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Current Password</label>
            <input type="password" {...register('currentPassword', { required: 'Current password is required' })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.currentPassword && <p className="text-sm text-red-600">{errors.currentPassword.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">New Password</label>
            <input type="password" {...register('newPassword', {
              required: 'New password is required',
              minLength: { value: 8, message: 'Min 8 characters' },
              maxLength: { value: 16, message: 'Max 16 characters' },
              pattern: { value: /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>])/, message: 'Must contain uppercase and special character' },
            })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.newPassword && <p className="text-sm text-red-600">{errors.newPassword.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Confirm New Password</label>
            <input type="password" {...register('confirmPassword', {
              required: 'Please confirm password',
              validate: (value) => value === newPassword || 'Passwords do not match',
            })} className="mt-1 block w-full border rounded-md px-3 py-2" />
            {errors.confirmPassword && <p className="text-sm text-red-600">{errors.confirmPassword.message}</p>}
          </div>
          <button type="submit" disabled={updatePasswordMutation.isPending} className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50">
            {updatePasswordMutation.isPending ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
