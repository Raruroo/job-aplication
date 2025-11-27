import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import JobCard from '../components/JobCard';
import JobForm from '../components/JobForm';
import Modal from '../components/Modal';
import Button from '../components/Button';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Loading from '../components/Loading';

const API_URL = 'http://localhost:3001/jobs';

const ApplicantDashboard = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [viewJob, setViewJob] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');

  useEffect(() => {
    fetchJobs();
  }, [user]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}?userId=${user.id}`);
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      alert('Failed to fetch jobs. Make sure JSON Server is running on port 3001.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddJob = async (jobData) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...jobData,
          userId: user.id
        }),
      });
      const newJob = await response.json();
      setJobs([...jobs, newJob]);
      setIsModalOpen(false);
      
      // Add notification
      await addNotification({
        userId: user.id,
        title: 'Application Added',
        message: `Your application for ${jobData.position} at ${jobData.company} has been recorded`,
        type: 'success'
      });
      
      alert('Job application added successfully!');
    } catch (error) {
      console.error('Error adding job:', error);
      alert('Failed to add job application.');
    }
  };

  const handleUpdateJob = async (jobData) => {
    try {
      const response = await fetch(`${API_URL}/${jobData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...jobData,
          userId: user.id
        }),
      });
      const updatedJob = await response.json();
      setJobs(jobs.map(job => job.id === updatedJob.id ? updatedJob : job));
      setIsModalOpen(false);
      setSelectedJob(null);
      alert('Job application updated successfully!');
    } catch (error) {
      console.error('Error updating job:', error);
      alert('Failed to update job application.');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job application?')) {
      return;
    }

    try {
      await fetch(`${API_URL}/${jobId}`, {
        method: 'DELETE',
      });
      setJobs(jobs.filter(job => job.id !== jobId));
      alert('Job application deleted successfully!');
    } catch (error) {
      console.error('Error deleting job:', error);
      alert('Failed to delete job application.');
    }
  };

  const handleEditJob = (job) => {
    setSelectedJob(job);
    setIsModalOpen(true);
  };

  const handleViewJob = (job) => {
    setViewJob(job);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedJob(null);
  };

  const handleSubmit = (jobData) => {
    if (selectedJob) {
      handleUpdateJob({ ...jobData, id: selectedJob.id });
    } else {
      handleAddJob(jobData);
    }
  };

  // Filter and search
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'All' || job.status === filterStatus;
    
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

  const statusCounts = {
    All: jobs.length,
    Applied: jobs.filter(j => j.status === 'Applied').length,
    Interview: jobs.filter(j => j.status === 'Interview').length,
    Accepted: jobs.filter(j => j.status === 'Accepted').length,
    Rejected: jobs.filter(j => j.status === 'Rejected').length,
  };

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
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white">My Job Applications</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Manage and track all your job applications</p>
          </div>
          <Button 
            variant="primary" 
            onClick={() => setIsModalOpen(true)}
            className="whitespace-nowrap"
          >
            + Add New Job
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {Object.entries(statusCounts).map(([status, count]) => (
            <div
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`p-4 rounded-lg cursor-pointer transition-all ${
                filterStatus === status
                  ? 'bg-blue-600 dark:bg-blue-700 text-white shadow-lg scale-105'
                  : 'bg-white dark:bg-gray-800 hover:shadow-md text-gray-800 dark:text-white'
              }`}
            >
              <p className={`text-sm font-medium ${filterStatus === status ? 'text-blue-100' : 'text-gray-600 dark:text-gray-400'}`}>
                {status}
              </p>
              <p className="text-2xl font-bold mt-1">{count}</p>
            </div>
          ))}
        </div>

        {/* Search and Filter */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-6">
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
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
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
      </div>

      {/* Job Cards Grid */}
      {sortedJobs.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No job applications found</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {searchTerm || filterStatus !== 'All' 
              ? 'Try adjusting your search or filter' 
              : 'Start by adding your first job application!'}
          </p>
          {!searchTerm && filterStatus === 'All' && (
            <Button variant="primary" onClick={() => setIsModalOpen(true)}>
              + Add Your First Job
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {sortedJobs.map(job => (
              <JobCard
                key={job.id}
                job={job}
                onEdit={handleEditJob}
                onDelete={handleDeleteJob}
                onView={handleViewJob}
              />
            ))}
          </div>
          <div className="text-center text-gray-600 dark:text-gray-400">
            Showing {sortedJobs.length} of {jobs.length} applications
          </div>
        </>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={selectedJob ? 'Edit Job Application' : 'Add New Job Application'}
      >
        <JobForm
          job={selectedJob}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={!!viewJob}
        onClose={() => setViewJob(null)}
        title="Job Application Details"
      >
        {viewJob && (
          <div className="space-y-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{viewJob.position}</h3>
              <p className="text-xl text-gray-600 dark:text-gray-400 mt-1">{viewJob.company}</p>
            </div>
            
            <div className="border-t dark:border-gray-700 pt-4 space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Status</p>
                <p className="text-lg font-semibold text-gray-800 dark:text-white">{viewJob.status}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Location</p>
                <p className="text-lg text-gray-800 dark:text-white">{viewJob.location}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Salary Range</p>
                <p className="text-lg text-gray-800 dark:text-white">{viewJob.salary}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Applied Date</p>
                <p className="text-lg text-gray-800 dark:text-white">
                  {new Date(viewJob.appliedDate).toLocaleDateString('id-ID', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Description</p>
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed mt-1">{viewJob.description}</p>
              </div>
            </div>

            <div className="border-t dark:border-gray-700 pt-4 flex gap-3">
              <Button variant="secondary" onClick={() => {
                setViewJob(null);
                handleEditJob(viewJob);
              }} className="flex-1">
                Edit
              </Button>
              <Button variant="outline" onClick={() => setViewJob(null)} className="flex-1">
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ApplicantDashboard;
