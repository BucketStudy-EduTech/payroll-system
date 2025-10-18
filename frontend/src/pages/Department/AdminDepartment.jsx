// AdminDepartment.jsx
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
  FaInfoCircle, // New Icon for Tooltip/Info
  FaLayerGroup // New Icon for Empty State
} from 'react-icons/fa';

// NOTE: Ensure 'react-icons' is installed: npm install react-icons
// This uses Tailwind CSS classes for styling.

// ======================================================================
// UTILITY HOOK: useDebounce
// ======================================================================
// This prevents the heavy filtering/sorting from running on every keystroke.
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Set a timeout to update the debounced value after the delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: Cancel the timeout if value changes (or component unmounts)
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};


// ======================================================================
// SAMPLE DATA
// ======================================================================
const initialDepartments = [
  { id: 1, name: "Accounts", manager: "John Doe", employees: 12 },
  { id: 2, name: "Marketing", manager: "Jane Smith", employees: 8 },
  { id: 3, name: "Development", manager: "Michael Brown", employees: 24 },
  { id: 4, name: "Human Resources", manager: "Emily Johnson", employees: 6 },
];

// ======================================================================
// 1. CUSTOM HOOK FOR DEPARTMENT MANAGEMENT LOGIC
// ======================================================================
const useDepartmentManager = (initialData = initialDepartments) => {
  const [departments, setDepartments] = useState(initialData);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [successMsg, setSuccessMsg] = useState("");
  const [editItem, setEditItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Debounce the search query for performance
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const nextId = () =>
    departments.length ? Math.max(...departments.map((d) => d.id)) + 1 : 1;

  const showFeedback = useCallback((message, duration = 3000) => {
    setSuccessMsg(message);
    setTimeout(() => setSuccessMsg(""), duration);
  }, []);

  // --- CRUD Operations ---
  const handleAdd = (data) => {
    const newDept = {
      id: nextId(),
      name: data.name.trim(),
      manager: data.manager.trim(),
      employees: Number(data.employeesCount) || 0,
    };
    setDepartments((prev) => [newDept, ...prev]);
    showFeedback(`Department "${newDept.name}" created successfully.`);
  };

  const openEdit = (dept) => {
    setEditItem({ ...dept, employees: String(dept.employees) });
  };

  const handleEditSave = (editedData) => {
    setDepartments((prev) =>
      prev.map((d) =>
        d.id === editedData.id
          ? { ...editedData, employees: Number(editedData.employees) || 0 }
          : d
      )
    );
    showFeedback(`Department "${editedData.name}" updated.`);
    setEditItem(null);
  };

  const closeEdit = () => setEditItem(null);
  const requestDelete = (id) => setConfirmDelete(id);
  
  const confirmDeleteYes = () => {
    setDepartments((prev) => prev.filter((d) => d.id !== confirmDelete));
    showFeedback("Department successfully removed.", 2500);
    setConfirmDelete(null);
  };
  const confirmDeleteNo = () => setConfirmDelete(null);

  // --- Filtering and Sorting Logic ---
  const filteredAndSorted = useMemo(() => {
    let result = departments.filter(
      (d) =>
        d.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
        d.manager.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
    );

    result.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (typeof valA === "string") {
        return sortOrder === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      } else {
        return sortOrder === "asc" ? valA - valB : valB - valA;
      }
    });
    return result;
  }, [departments, debouncedSearchQuery, sortField, sortOrder]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  return {
    departments,
    filteredAndSorted,
    searchQuery,
    setSearchQuery,
    sortField,
    sortOrder,
    toggleSort,
    successMsg,
    handleAdd,
    editItem,
    openEdit,
    handleEditSave,
    closeEdit,
    confirmDelete,
    requestDelete,
    confirmDeleteYes,
    confirmDeleteNo,
  };
};

// ======================================================================
// 2. DepartmentForm Component (Add Form)
// ======================================================================
function DepartmentForm({ handleAdd, error, setError, successMsg }) {
  const [name, setName] = useState("");
  const [manager, setManager] = useState("");
  const [employeesCount, setEmployeesCount] = useState("");

  const resetForm = () => {
    setName("");
    setManager("");
    setEmployeesCount("");
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const trimmedName = name.trim();
    const trimmedManager = manager.trim();

    if (!trimmedName) return setError("Department Name field is required.");
    if (!trimmedManager) return setError("Manager Name field is required.");

    handleAdd({ name: trimmedName, manager: trimmedManager, employeesCount });
    resetForm();
  };

  const isFormValid = name.trim() && manager.trim();

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-white rounded-2xl p-6 shadow-xl border border-gray-100 mb-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center">
        {/* Name Input */}
        <label className="md:col-span-1 text-sm font-medium text-gray-600">Department Name *</label>
        <input
          className="md:col-span-2 rounded-lg border border-gray-200 px-4 py-2.5 focus:ring-2 focus:ring-purple-400"
          placeholder="e.g., Quality Assurance"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* Manager Input */}
        <label className="md:col-span-1 text-sm font-medium text-gray-600">Manager *</label>
        <input
          className="md:col-span-2 rounded-lg border border-gray-200 px-4 py-2.5 focus:ring-2 focus:ring-purple-400"
          placeholder="Manager full name"
          value={manager}
          onChange={(e) => setManager(e.target.value)}
        />

        {/* Employees Input with Enhanced Feedback */}
        <label className="md:col-span-1 text-sm font-medium text-gray-600 flex items-center gap-1">
          Employees 
          <span className="group relative">
            <FaInfoCircle className="h-3 w-3 text-gray-400 hover:text-purple-600 transition cursor-help" />
            <span className="absolute left-1/2 bottom-full -translate-x-1/2 mb-2 w-48 p-2 text-xs text-white bg-gray-700 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              Initial count for the department. Must be a whole number.
            </span>
          </span>
        </label>
        <input
          type="text" // Changed to text to better handle validation/masking logic
          min="0"
          className={`md:col-span-1 rounded-lg border px-4 py-2.5 focus:ring-2 ${
            employeesCount && (Number(employeesCount) < 0 || !Number.isInteger(Number(employeesCount))) 
              ? 'border-red-400 focus:ring-red-200' 
              : 'border-gray-200 focus:ring-purple-200'
          }`}
          placeholder="0"
          value={employeesCount}
          onChange={(e) => {
            // Allow only non-negative integers
            const value = e.target.value;
            setEmployeesCount(value.replace(/[^0-9]/g, ''));
          }}
        />

        {/* Actions */}
        <div className="md:col-span-6 flex gap-3 justify-end mt-2">
          <button
            type="button"
            onClick={resetForm}
            className="rounded-lg px-4 py-2 border border-gray-300 text-sm text-gray-700 hover:bg-gray-100 transition duration-200"
          >
            Clear Form
          </button>
          <button
            type="submit"
            disabled={!isFormValid}
            className={`rounded-lg px-4 py-2 flex items-center gap-2 text-white text-sm font-semibold transition duration-200 ${
              isFormValid
                ? "bg-purple-600 hover:bg-purple-700 shadow-md hover:shadow-lg"
                : "bg-purple-400 cursor-not-allowed"
            }`}
          >
            <FaPlus className="h-3 w-3" />
            Submit New Record
          </button>
        </div>
      </div>

      {/* Feedback Messages */}
      {error && (
        <p className="mt-3 text-sm text-red-600 font-medium flex items-center gap-2 border-t pt-3 border-red-100">
          <FaExclamationTriangle className="h-4 w-4" /> **Validation Error:** {error}
        </p>
      )}
      <AnimatePresence>
        {successMsg && (
            <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-3 text-sm text-green-600 font-medium flex items-center gap-2 border-t pt-3 border-green-100"
            >
                <FaCheckCircle className="h-4 w-4" /> **Success:** {successMsg}
            </motion.p>
        )}
      </AnimatePresence>
    </motion.form>
  );
}

// ======================================================================
// 3. DepartmentTable Component
// ======================================================================
function DepartmentTable({
  departments,
  sortField,
  sortOrder,
  toggleSort,
  openEdit,
  requestDelete,
}) {
  const SortIndicator = ({ field }) => {
    if (sortField !== field) return <FaSort className="inline ml-1 h-3 w-3 text-gray-400" />;
    return sortOrder === "asc" 
      ? <FaSortUp className="inline ml-1 h-3 w-3 text-purple-600" /> 
      : <FaSortDown className="inline ml-1 h-3 w-3 text-purple-600" />;
  };

  const isTableEmpty = departments.length === 0;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full table-auto divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr className="text-gray-700">
            {/* Table Headers with enhanced hover state and tooltips */}
            {[
              { key: "name", label: "Department" },
              { key: "manager", label: "Manager" },
              { key: "employees", label: "Employees" },
            ].map((col) => (
              <th
                key={col.key}
                onClick={() => toggleSort(col.key)}
                className={`px-6 py-4 text-sm font-semibold text-left cursor-pointer select-none whitespace-nowrap transition duration-200 ${
                  col.key === 'employees' ? 'text-center' : ''
                } ${
                  sortField === col.key ? 'text-purple-600' : 'hover:text-purple-600'
                }`}
              >
                {col.label} <SortIndicator field={col.key} />
              </th>
            ))}
            <th className="px-6 py-4 text-sm font-semibold text-right pr-8 whitespace-nowrap">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {isTableEmpty ? (
            <tr>
              <td
                colSpan="4"
                className="px-6 py-12 text-center text-gray-500 text-base bg-white"
              >
                <FaLayerGroup className="h-8 w-8 text-gray-300 mx-auto mb-3" />
                <p className="font-bold text-lg text-gray-700">No Records Found</p>
                <p className="text-sm mt-1">
                  Your search criteria returned no departments. Adjust your search or add a new record above.
                </p>
              </td>
            </tr>
          ) : (
            departments.map((d, idx) => (
              <tr
                key={d.id}
                className={`transition duration-150 ${
                  idx % 2 === 0 ? "bg-white hover:bg-purple-50/50" : "bg-gray-50 hover:bg-purple-100/50"
                }`}
              >
                <td className="px-6 py-4 text-sm text-gray-800 font-medium">{d.name}</td>
                <td className="px-6 py-4 text-sm text-gray-700">{d.manager}</td>
                <td className="px-6 py-4 text-sm text-center text-gray-700">{d.employees}</td>
                <td className="px-6 py-4 text-sm text-right pr-8">
                  <div className="inline-flex items-center gap-2">
                    <button
                      onClick={() => openEdit(d)}
                      className="p-2 rounded-full text-purple-600 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition duration-150"
                      title="Edit Department"
                    >
                      <FaEdit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => requestDelete(d.id)}
                      className="p-2 rounded-full text-red-600 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 transition duration-150"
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
  );
}

// ======================================================================
// 4. EditModal Component
// ======================================================================
function EditModal({ editItem, onSave, onClose }) {
  const [formData, setFormData] = useState(editItem);
  const [error, setError] = useState("");

  useEffect(() => {
    setFormData(editItem);
  }, [editItem]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setError("");
    let newValue = value;

    if (name === "employees") {
      newValue = value.replace(/[^0-9]/g, '');
    }

    setFormData((prev) => ({ ...prev, [name]: newValue }));
  };

  const handleSave = () => {
    setError("");
    const trimmedName = formData.name.trim();
    const trimmedManager = formData.manager.trim();

    if (!trimmedName) return setError("Department Name is required.");
    if (!trimmedManager) return setError("Manager Name is required.");

    onSave({ ...formData, name: trimmedName, manager: trimmedManager });
  };

  const isFormValid = formData.name.trim() && formData.manager.trim();

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="w-full max-w-xl bg-white rounded-2xl p-6 shadow-2xl border border-gray-100"
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 50 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold text-gray-800 mb-5 border-b pb-2">
          Update Department Details
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="text-sm text-gray-600 font-medium">Name *
            <input name="name" className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2 focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition" value={formData.name} onChange={handleChange} />
          </label>

          <label className="text-sm text-gray-600 font-medium">Manager *
            <input name="manager" className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2 focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition" value={formData.manager} onChange={handleChange} />
          </label>

          <label className="text-sm text-gray-600 md:col-span-2 font-medium">Employees Count
            <input name="employees" type="number" min="0" className="mt-2 w-36 rounded-lg border border-gray-200 px-3 py-2 focus:ring-2 focus:ring-purple-400 focus:border-purple-400 transition" value={formData.employees} onChange={handleChange} />
          </label>
        </div>

        {error && (
            <p className="mt-4 text-sm text-red-600 font-medium flex items-center gap-2">
                <FaExclamationTriangle className="h-4 w-4" /> {error}
            </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg px-4 py-2 border border-gray-300 text-sm text-gray-700 hover:bg-gray-100 transition">Cancel</button>
          <button
            onClick={handleSave}
            disabled={!isFormValid}
            className={`rounded-lg px-4 py-2 text-white text-sm font-semibold transition ${
              isFormValid ? "bg-purple-600 hover:bg-purple-700" : "bg-purple-400 cursor-not-allowed"
            }`}
          >
            Save Changes
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ======================================================================
// 5. DeleteModal Component
// ======================================================================
function DeleteModal({ deptName, onConfirm, onCancel }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onCancel}
    >
      <motion.div
        className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl border border-gray-100"
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 50 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold text-red-600 mb-2 flex items-center gap-2 border-b border-red-100 pb-2">
          <FaExclamationTriangle className="h-5 w-5" />
          Confirm Deletion
        </h3>
        <p className="text-sm text-gray-700 mt-4 mb-6">
          You are about to permanently delete the department **{deptName}**. This action
          cannot be reversed. Please confirm to proceed.
        </p>

        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="rounded-lg px-4 py-2 border border-gray-300 text-sm text-gray-700 hover:bg-gray-100 transition">Cancel</button>
          <button onClick={onConfirm} className="rounded-lg px-4 py-2 flex items-center gap-2 bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition">
            <FaTrash className="h-3 w-3" />
            Delete Permanently
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ======================================================================
// 6. Main Export Component
// ======================================================================
export default function AdminDepartment() {
  const {
    departments,
    filteredAndSorted,
    searchQuery,
    setSearchQuery,
    sortField,
    sortOrder,
    toggleSort,
    successMsg,
    handleAdd,
    editItem,
    openEdit,
    handleEditSave,
    closeEdit,
    confirmDelete,
    requestDelete,
    confirmDeleteYes,
    confirmDeleteNo,
  } = useDepartmentManager(initialDepartments);

  const [addError, setAddError] = useState("");
  const deptToDelete = departments.find(d => d.id === confirmDelete)?.name || 'this record';

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-purple-50/30 to-indigo-50 px-6 md:px-12 py-10">
      
      {/* Page Header and Search */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 border-b border-gray-200 pb-4">
        <h2 className="text-3xl font-extrabold text-gray-900 flex items-center gap-2">
        
          Department Management
        </h2>

        {/* Search bar with smoother debounce handling */}
        <div className="relative w-full md:w-80">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
                type="text"
                placeholder="Search departments or managers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-gray-300 pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm transition"
            />
        </div>
      </div>

      {/* 1. Add Department Form */}
      <DepartmentForm
        handleAdd={handleAdd}
        error={addError}
        setError={setAddError}
        successMsg={successMsg}
      />

      {/* 2. Departments Table */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05 }}
        className="bg-white rounded-2xl overflow-hidden shadow-2xl border border-gray-100"
      >
        <DepartmentTable
          departments={filteredAndSorted}
          sortField={sortField}
          sortOrder={sortOrder}
          toggleSort={toggleSort}
          openEdit={openEdit}
          requestDelete={requestDelete}
        />
      </motion.div>

      {/* 3. Modals */}
      <AnimatePresence>
        {editItem && (
          <EditModal
            editItem={editItem}
            onSave={handleEditSave}
            onClose={closeEdit}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmDelete && (
          <DeleteModal
            deptName={deptToDelete}
            onConfirm={confirmDeleteYes}
            onCancel={confirmDeleteNo}
          />
        )}
      </AnimatePresence>
    </div>
  );
}