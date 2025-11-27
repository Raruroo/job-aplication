import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import StatCard from '../components/StatCard';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Button from '../components/Button';
import Loading from '../components/Loading';

const API_URL = 'http://localhost:3001/jobs';

const HRDashboard = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [jobsResponse, usersResponse] = await Promise.all([
        fetch(API_URL),
        fetch('http://localhost:3001/users?role=applicant')
      ]);
      const jobsData = await jobsResponse.json();
      const usersData = await usersResponse.json();
      setJobs(jobsData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (jobId, newStatus) => {
    try {
      const job = jobs.find(j => j.id === jobId);
      const response = await fetch(`${API_URL}/${jobId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const updatedJob = await response.json();
      setJobs(jobs.map(j => j.id === jobId ? updatedJob : j));

      // Send notification to applicant
      if (job.userId) {
        await addNotification({
          userId: job.userId,
          title: 'Application Status Updated',
          message: `Your application for ${job.position} at ${job.company} has been updated to: ${newStatus}`,
          type: newStatus === 'Accepted' ? 'success' : newStatus === 'Rejected' ? 'error' : 'info'
        });
      }

      alert('Status updated successfully!');
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status.');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this application?')) {
      return;
    }

    try {
      await fetch(`${API_URL}/${jobId}`, {
        method: 'DELETE',
      });
      setJobs(jobs.filter(j => j.id !== jobId));
      alert('Application deleted successfully!');
    } catch (error) {
      console.error('Error deleting job:', error);
      alert('Failed to delete application.');
    }
  };

  // Statistics
  const stats = {
    totalApplications: jobs.length,
    totalApplicants: new Set(jobs.map(j => j.userId)).size,
    applied: jobs.filter(j => j.status === 'Applied').length,
    interview: jobs.filter(j => j.status === 'Interview').length,
    accepted: jobs.filter(j => j.status === 'Accepted').length,
    rejected: jobs.filter(j => j.status === 'Rejected').length
  };

  // Filter and search
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Sort
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    switch (sortBy) {
      case 'date-desc':
        return new Date(b.appliedDate) - new Date(a.appliedDate);
      case 'date-asc':
        return new Date(a.appliedDate) - new Date(b.appliedDate);
      case 'company':
        return a.company.localeCompare(b.company);
      case 'position':
        return a.position.localeCompare(b.position);
      default:
        return 0;
    }
  });

  const statusOptions = [
    { value: 'All', label: 'All Status' },
    { value: 'Applied', label: 'Applied' },
    { value: 'Interview', label: 'Interview' },
    { value: 'Accepted', label: 'Accepted' },
    { value: 'Rejected', label: 'Rejected' },
    { value: 'Pending', label: 'Pending' }
  ];

  const sortOptions = [
    { value: 'date-desc', label: 'Newest First' },
    { value: 'date-asc', label: 'Oldest First' },
    { value: 'company', label: 'Company A-Z' },
    { value: 'position', label: 'Position A-Z' }
  ];

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white">HR Dashboard</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage all job applications and track recruitment progress
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <StatCard
          title="Total Applications"
          value={stats.totalApplications}
          icon="📋"
          color="blue"
        />
        <StatCard
          title="Total Applicants"
          value={stats.totalApplicants}
          icon="👥"
          color="purple"
        />
        <StatCard
          title="Applied"
          value={stats.applied}
          icon="📝"
          color="blue"
        />
        <StatCard
          title="Interview"
          value={stats.interview}
          icon="💼"
          color="yellow"
        />
        <StatCard
          title="Accepted"
          value={stats.accepted}
          icon="✅"
          color="green"
        />
        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon="❌"
          color="red"
        />
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search by position, company, or location..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              name="status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={statusOptions}
            />
            <Select
              name="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              options={sortOptions}
            />
          </div>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Position
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Salary
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Applied Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {sortedJobs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    No applications found
                  </td>
                </tr>
              ) : (
                sortedJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {job.position}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">{job.company}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 dark:text-gray-400">{job.location}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 dark:text-gray-400">{job.salary}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(job.appliedDate).toLocaleDateString('id-ID')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={job.status}
                        onChange={(e) => handleStatusChange(job.id, e.target.value)}
                        className="text-sm px-2 py-1 rounded-full border-0 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Applied">Applied</option>
                        <option value="Interview">Interview</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Pending">Pending</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleDeleteJob(job.id)}
                        className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary */}
      <div className="mt-6 text-center text-gray-600 dark:text-gray-400">
        Showing {sortedJobs.length} of {jobs.length} applications
      </div>
    </div>
  );
};

export default HRDashboard;
