/* eslint-disable no-unused-vars */
// AdminDepartment.jsx
// eslint-disable-next-line no-unused-vars
import React, { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaSortUp, 
  FaSortDown, 
  FaSort, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaSearch,
  FaInfoCircle,
  FaLayerGroup,
  FaSync,
  FaUsers
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import Toast from '../../components/Toast/Toast';

// Debounce hook for search performance
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

// Custom hook for department management
const useDepartmentManager = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState("deptName");
  const [sortOrder, setSortOrder] = useState("asc");
  const [successMsg, setSuccessMsg] = useState("");
  const [error, setError] = useState("");
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");

  const { user } = useAuth();
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Show toast message
  const showToastMessage = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Fetch departments from backend
  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/admin/departments', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch departments');
      }

      const data = await response.json();
      setDepartments(data);
    } catch (err) {
      console.error('Error fetching departments:', err);
      setError('Failed to load departments: ' + err.message);
      showToastMessage('Failed to load departments', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  // Add new department
  const handleAdd = async (data) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/admin/departments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          deptName: data.name.trim()
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to create department');
      }

      const newDept = await response.json();
      setDepartments(prev => [newDept, ...prev]);
      showToastMessage(`Department "${newDept.deptName}" created successfully`, 'success');
      return true;
    } catch (err) {
      console.error('Error creating department:', err);
      showToastMessage(`Failed to create department: ${err.message}`, 'error');
      return false;
    }
  };

  // Update department
  const handleEditSave = async (editedData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/api/admin/departments/${editedData.deptId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          deptName: editedData.deptName.trim()
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to update department');
      }

      const updatedDept = await response.json();
      setDepartments(prev => prev.map(d => 
        d.deptId === updatedDept.deptId ? updatedDept : d
      ));
      showToastMessage(`Department "${updatedDept.deptName}" updated successfully`, 'success');
      setEditItem(null);
      return true;
    } catch (err) {
      console.error('Error updating department:', err);
      showToastMessage(`Failed to update department: ${err.message}`, 'error');
      return false;
    }
  };

  // Delete department
  const handleDelete = async (deptId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8080/api/admin/departments/${deptId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Failed to delete department');
      }

      setDepartments(prev => prev.filter(d => d.deptId !== deptId));
      showToastMessage('Department deleted successfully', 'success');
      setConfirmDelete(null);
      return true;
    } catch (err) {
      console.error('Error deleting department:', err);
      showToastMessage(`Failed to delete department: ${err.message}`, 'error');
      return false;
    }
  };

  // Sorting and filtering
  const filteredAndSorted = useMemo(() => {
    let result = departments.filter(dept =>
      dept.deptName.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
    );

    result.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (typeof valA === "string") {
        return sortOrder === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }
      return sortOrder === "asc" ? valA - valB : valB - valA;
    });

    return result;
  }, [departments, debouncedSearchQuery, sortField, sortOrder]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortOrder(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  return {
    departments: filteredAndSorted,
    loading,
    searchQuery,
    setSearchQuery,
    sortField,
    sortOrder,
    toggleSort,
    successMsg,
    error,
    handleAdd,
    editItem,
    setEditItem,
    handleEditSave,
    confirmDelete,
    setConfirmDelete,
    handleDelete,
    showToast,
    toastMessage,
    toastType,
    refetchDepartments: fetchDepartments
  };
};

// Department Form Component
function DepartmentForm({ handleAdd, loading }) {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setName("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    const success = await handleAdd({ name: name.trim() });
    if (success) {
      resetForm();
    }
    setSubmitting(false);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-end">
        {/* Department Name Input */}
        <div className="lg:col-span-3">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Department Name *
          </label>
          <input
            type="text"
            placeholder="Enter department name (e.g., Engineering, Marketing)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={submitting}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors disabled:bg-gray-50 disabled:cursor-not-allowed"
            required
          />
        </div>

        {/* Submit Button */}
        <div className="lg:col-span-1">
          <button
            type="submit"
            disabled={!name.trim() || submitting}
            className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <FaSync className="animate-spin h-4 w-4" />
                Creating...
              </>
            ) : (
              <>
                <FaPlus className="h-4 w-4" />
                Add Department
              </>
            )}
          </button>
        </div>
      </div>

      {/* Helper Text */}
      <p className="text-sm text-gray-500 mt-3 flex items-center gap-2">
        <FaInfoCircle className="h-4 w-4" />
        Departments will be available immediately for employee assignments
      </p>
    </motion.form>
  );
}

// Department Table Component
function DepartmentTable({
  departments,
  loading,
  sortField,
  sortOrder,
  toggleSort,
  setEditItem,
  setConfirmDelete
}) {
  const SortIndicator = ({ field }) => {
    if (sortField !== field) return <FaSort className="inline ml-1 h-3 w-3 text-gray-400" />;
    return sortOrder === "asc" 
      ? <FaSortUp className="inline ml-1 h-3 w-3 text-indigo-600" /> 
      : <FaSortDown className="inline ml-1 h-3 w-3 text-indigo-600" />;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-12 shadow-lg border border-gray-100">
        <div className="flex flex-col items-center justify-center">
          <FaSync className="animate-spin h-8 w-8 text-indigo-600 mb-4" />
          <p className="text-gray-600">Loading departments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                onClick={() => toggleSort("deptName")}
                className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
              >
                Department Name <SortIndicator field="deptName" />
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Department ID
              </th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider pr-8">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 bg-white">
            {departments.length === 0 ? (
              <tr>
                <td colSpan="3" className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <FaLayerGroup className="h-12 w-12 text-gray-300 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No departments found</h3>
                    <p className="text-gray-500 max-w-md">
                      {departments.length === 0 
                        ? "Get started by creating your first department above."
                        : "No departments match your search criteria."
                      }
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              departments.map((dept, index) => (
                <tr 
                  key={dept.deptId} 
                  className="hover:bg-gray-50 transition-colors duration-150"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                        <FaUsers className="h-5 w-5 text-indigo-600" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-semibold text-gray-900">
                          {dept.deptName}
                        </div>
                        <div className="text-xs text-gray-500">
                          Created department
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 font-mono">
                      #{dept.deptId.toString().padStart(3, '0')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right pr-8">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setEditItem(dept)}
                        className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors duration-200"
                        title="Edit Department"
                      >
                        <FaEdit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(dept.deptId)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors duration-200"
                        title="Delete Department"
                      >
                        <FaTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Edit Modal Component
// eslint-disable-next-line no-unused-vars
function EditModal({ editItem, onSave, onClose, loading }) {
  const [formData, setFormData] = useState(editItem);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setFormData(editItem);
  }, [editItem]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.deptName.trim()) return;

    setSubmitting(true);
    await onSave(formData);
    setSubmitting(false);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl"
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 50 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FaEdit className="h-5 w-5 text-indigo-600" />
          Edit Department
        </h3>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department Name *
              </label>
              <input
                type="text"
                value={formData.deptName}
                onChange={(e) => setFormData(prev => ({ ...prev, deptName: e.target.value }))}
                disabled={submitting}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors disabled:bg-gray-50"
                required
              />
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600">
                <strong>Department ID:</strong> #{editItem.deptId.toString().padStart(3, '0')}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!formData.deptName.trim() || submitting}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <FaSync className="animate-spin h-4 w-4" />
                  Updating...
                </>
              ) : (
                <>
                  <FaCheckCircle className="h-4 w-4" />
                  Update Department
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// Delete Modal Component
// eslint-disable-next-line no-unused-vars
function DeleteModal({ deptName, deptId, onConfirm, onCancel, loading }) {
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    setSubmitting(true);
    await onConfirm(deptId);
    setSubmitting(false);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onCancel}
    >
      <motion.div
        className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl"
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 50 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-shrink-0 h-10 w-10 bg-red-100 rounded-full flex items-center justify-center">
            <FaExclamationTriangle className="h-5 w-5 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Delete Department</h3>
            <p className="text-sm text-gray-600">This action cannot be undone</p>
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-red-800">
            Are you sure you want to delete <strong>"{deptName}"</strong>? 
            This will permanently remove the department from the system.
          </p>
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={submitting}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? (
              <>
                <FaSync className="animate-spin h-4 w-4" />
                Deleting...
              </>
            ) : (
              <>
                <FaTrash className="h-4 w-4" />
                Delete Department
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Main Component
export default function AdminDepartment() {
  const {
    departments,
    loading,
    searchQuery,
    setSearchQuery,
    sortField,
    sortOrder,
    toggleSort,
    handleAdd,
    editItem,
    setEditItem,
    handleEditSave,
    confirmDelete,
    setConfirmDelete,
    handleDelete,
    showToast,
    toastMessage,
    toastType,
    refetchDepartments
  } = useDepartmentManager();

  const deptToDelete = departments.find(d => d.deptId === confirmDelete);

  return (
    <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-8 py-8">
      {/* Toast Notifications */}
      {showToast && (
        <Toast message={toastMessage} type={toastType} />
      )}

      {/* Page Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Department Management
            </h1>
            <p className="text-gray-600">
              Create and manage departments for your organization
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={refetchDepartments}
              disabled={loading}
              className="px-4 py-2 text-gray-700 hover:bg-white rounded-lg border border-gray-300 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <FaSync className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>

            <div className="relative w-full lg:w-64">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search departments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Add Department Form */}
        <DepartmentForm 
          handleAdd={handleAdd} 
          loading={loading}
        />

        {/* Departments Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <DepartmentTable
            departments={departments}
            loading={loading}
            sortField={sortField}
            sortOrder={sortOrder}
            toggleSort={toggleSort}
            setEditItem={setEditItem}
            setConfirmDelete={setConfirmDelete}
          />
        </motion.div>

        {/* Statistics */}
        {!loading && departments.length > 0 && (
          <div className="mt-6 text-sm text-gray-500">
            Showing {departments.length} department{departments.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {editItem && (
          <EditModal
            editItem={editItem}
            onSave={handleEditSave}
            onClose={() => setEditItem(null)}
            loading={loading}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmDelete && deptToDelete && (
          <DeleteModal
            deptName={deptToDelete.deptName}
            deptId={deptToDelete.deptId}
            onConfirm={handleDelete}
            onCancel={() => setConfirmDelete(null)}
            loading={loading}
          />
        )}
      </AnimatePresence>
    </div>
  );
}