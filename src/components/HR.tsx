import { useEffect, useState } from 'react';
import { Search, Eye, Mail, Briefcase, Users as UsersIcon, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { LoadingSpinner } from './LoadingSpinner';
import { Tooltip } from './Tooltip';
import { Modal } from './Modal';
import { Toast } from './Toast';
import { mockEmployees } from '../data/mockData';

interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  status: 'active' | 'on_leave';
  email: string;
  created_at?: string;
}

export function HR() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Employee | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    filterEmployees();
  }, [searchTerm, departmentFilter, employees]);

  async function loadEmployees() {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const employees = data && data.length > 0 ? data : mockEmployees.map((emp, idx) => ({
        id: `mock-${idx}`,
        name: emp.name,
        role: emp.role,
        department: emp.department,
        status: emp.status as 'active' | 'on_leave',
        email: emp.email,
        created_at: new Date().toISOString(),
      }));

      setEmployees(employees);
      setFilteredEmployees(employees);
    } catch (error) {
      console.error('Error loading employees:', error);
      const employees = mockEmployees.map((emp, idx) => ({
        id: `mock-${idx}`,
        name: emp.name,
        role: emp.role,
        department: emp.department,
        status: emp.status as 'active' | 'on_leave',
        email: emp.email,
        created_at: new Date().toISOString(),
      }));
      setEmployees(employees);
      setFilteredEmployees(employees);
    } finally {
      setLoading(false);
    }
  }

  function filterEmployees() {
    let filtered = employees;

    if (searchTerm) {
      filtered = filtered.filter(
        (emp) =>
          emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          emp.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (departmentFilter !== 'all') {
      filtered = filtered.filter((emp) => emp.department === departmentFilter);
    }

    setFilteredEmployees(filtered);
  }

  async function handleUpdateEmployee() {
    if (!editForm) return;

    setSaving(true);
    try {
      if (editForm.id.startsWith('mock-')) {
        const updatedEmployees = employees.map(e => e.id === editForm.id ? editForm : e);
        setEmployees(updatedEmployees);
        setSelectedEmployee(editForm);
        setToast({ message: 'Profile updated successfully (mock data)', type: 'success' });
      } else {
        const { error } = await supabase
          .from('employees')
          .update({
            name: editForm.name,
            email: editForm.email,
            role: editForm.role,
            department: editForm.department,
            status: editForm.status,
          })
          .eq('id', editForm.id);

        if (error) throw error;

        const updatedEmployees = employees.map(e => e.id === editForm.id ? editForm : e);
        setEmployees(updatedEmployees);
        setSelectedEmployee(editForm);
        setToast({ message: 'Profile updated successfully', type: 'success' });
      }
      setIsEditing(false);
      setEditForm(null);
    } catch (error) {
      console.error('Error updating employee:', error);
      setToast({ message: 'Failed to update profile', type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  const getStatusBadge = (status: string) => {
    if (status === 'active') {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/70 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-700">
          Active
        </span>
      );
    }
    return (
      <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900/70 text-yellow-800 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-700">
        On Leave
      </span>
    );
  };

  const departments = Array.from(new Set(employees.map((emp) => emp.department)));

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Human Resources</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your workforce and employee information.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="search"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
              aria-label="Search employees"
            />
          </div>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent transition-all bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            aria-label="Filter by department"
          >
            <option value="all">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Total Employees</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">{employees.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Active Employees</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-300">
            {employees.filter((emp) => emp.status === 'active').length}
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">On Leave</p>
          <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-300">
            {employees.filter((emp) => emp.status === 'on_leave').length}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="The employee's job title or position within the company" position="top">
                    <span className="cursor-help">Role</span>
                  </Tooltip>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="The organizational unit or team the employee belongs to" position="top">
                    <span className="cursor-help">Department</span>
                  </Tooltip>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  <Tooltip content="The employee's current work availability status" position="top">
                    <span className="cursor-help">Status</span>
                  </Tooltip>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredEmployees.map((employee) => (
                <tr
                  key={employee.id}
                  className="hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors cursor-pointer"
                >
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 font-semibold">
                        {employee.name.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{employee.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{employee.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-gray-100">{employee.role}</div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-gray-100">{employee.department}</div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">{getStatusBadge(employee.status)}</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setSelectedEmployee(employee);
                        setIsModalOpen(true);
                      }}
                      className="flex items-center gap-2 px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-all"
                      aria-label={`View profile for ${employee.name}`}
                    >
                      <Eye className="w-4 h-4" />
                      <span>View Profile</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-700">
          {filteredEmployees.map((employee) => (
            <div
              key={employee.id}
              className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 font-semibold flex-shrink-0">
                  {employee.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-0.5">
                    {employee.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {employee.email}
                  </p>
                </div>
                {getStatusBadge(employee.status)}
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Role</span>
                  <span className="text-gray-900 dark:text-gray-100 font-medium">{employee.role}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Department</span>
                  <span className="text-gray-900 dark:text-gray-100 font-medium">{employee.department}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedEmployee(employee);
                  setIsModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-all border border-blue-200 dark:border-blue-800"
                aria-label={`View profile for ${employee.name}`}
              >
                <Eye className="w-4 h-4" />
                <span>View Profile</span>
              </button>
            </div>
          ))}
        </div>

        {filteredEmployees.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No employees found matching your criteria.</p>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedEmployee(null);
        }}
        title="Employee Profile"
      >
        {selectedEmployee && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 pb-6 border-b border-gray-200 dark:border-gray-700">
              <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-2xl">
                {selectedEmployee.name.split(' ').map((n) => n[0]).join('')}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedEmployee.name}</h3>
                <p className="text-gray-600 dark:text-gray-400">{selectedEmployee.role}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                  <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Email Address</p>
                  <p className="text-gray-900 dark:text-white font-medium">{selectedEmployee.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="p-2 bg-teal-100 dark:bg-teal-900/50 rounded-lg">
                  <Briefcase className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                </div>
                <div>
                  <Tooltip content="The employee's job title or position within the company" position="top">
                    <p className="text-sm text-gray-600 dark:text-gray-400 cursor-help">Job Title</p>
                  </Tooltip>
                  <p className="text-gray-900 dark:text-white font-medium">{selectedEmployee.role}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
                  <UsersIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <Tooltip content="The organizational unit or team the employee belongs to" position="top">
                    <p className="text-sm text-gray-600 dark:text-gray-400 cursor-help">Department</p>
                  </Tooltip>
                  <p className="text-gray-900 dark:text-white font-medium">{selectedEmployee.department}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="p-2 bg-orange-100 dark:bg-orange-900/50 rounded-lg">
                  <Calendar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <Tooltip content="The employee's current work availability status" position="top">
                    <p className="text-sm text-gray-600 dark:text-gray-400 cursor-help">Employment Status</p>
                  </Tooltip>
                  <div className="mt-1">{getStatusBadge(selectedEmployee.status)}</div>
                </div>
              </div>

              {selectedEmployee.created_at && (
                <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg col-span-2">
                  <div className="p-2 bg-gray-100 dark:bg-gray-600 rounded-lg">
                    <Calendar className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Joined Date</p>
                    <p className="text-gray-900 dark:text-white font-medium">
                      {new Date(selectedEmployee.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">About</h3>
              <p className="text-gray-700 dark:text-gray-300">
                {selectedEmployee.name} is a {selectedEmployee.role} in the {selectedEmployee.department} department.
                Currently {selectedEmployee.status === 'active' ? 'actively working' : 'on leave'} at the company.
              </p>
            </div>

            {!isEditing ? (
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setEditForm(selectedEmployee);
                  }}
                  className="flex-1 px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors font-medium"
                >
                  Edit Profile
                </button>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedEmployee(null);
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={editForm?.name || ''}
                      onChange={(e) => setEditForm(editForm ? { ...editForm, name: e.target.value } : null)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={editForm?.email || ''}
                      onChange={(e) => setEditForm(editForm ? { ...editForm, email: e.target.value } : null)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Job Title
                    </label>
                    <input
                      type="text"
                      value={editForm?.role || ''}
                      onChange={(e) => setEditForm(editForm ? { ...editForm, role: e.target.value } : null)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Department
                    </label>
                    <input
                      type="text"
                      value={editForm?.department || ''}
                      onChange={(e) => setEditForm(editForm ? { ...editForm, department: e.target.value } : null)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Status
                    </label>
                    <select
                      value={editForm?.status || 'active'}
                      onChange={(e) => setEditForm(editForm ? { ...editForm, status: e.target.value as Employee['status'] } : null)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="active">Active</option>
                      <option value="on_leave">On Leave</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleUpdateEmployee}
                    disabled={saving}
                    className="flex-1 px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditForm(null);
                    }}
                    disabled={saving}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
