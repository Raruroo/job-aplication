import React, { useState, useEffect } from 'react';
import JobCard from '../components/JobCard';
import JobForm from '../components/JobForm';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Loading from '../components/Loading';

const API_URL = 'http://localhost:3001/jobs';

const HomePage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [viewJob, setViewJob] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');

  // GET - Fetch all jobs
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      alert('Failed to fetch jobs. Make sure JSON Server is running on port 3001.');
    } finally {
      setLoading(false);
    }
  };

  // POST - Add new job
  const handleAddJob = async (jobData) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobData),
      });
      const newJob = await response.json();
      setJobs([...jobs, newJob]);
      setIsModalOpen(false);
      alert('Job application added successfully!');
    } catch (error) {
      console.error('Error adding job:', error);
      alert('Failed to add job application.');
    }
  };

  // PUT - Update existing job
  const handleUpdateJob = async (jobData) => {
    try {
      const response = await fetch(`${API_URL}/${jobData.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobData),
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

  // DELETE - Remove job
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

  const filteredJobs = filterStatus === 'All' 
    ? jobs 
    : jobs.filter(job => job.status === filterStatus);

  const statusCounts = {
    All: jobs.length,
    Applied: jobs.filter(j => j.status === 'Applied').length,
    Interview: jobs.filter(j => j.status === 'Interview').length,
    Accepted: jobs.filter(j => j.status === 'Accepted').length,
    Rejected: jobs.filter(j => j.status === 'Rejected').length,
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">My Job Applications</h2>
            <p className="text-gray-600 mt-2">Manage and track all your job applications</p>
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
                  ? 'bg-blue-600 text-white shadow-lg scale-105'
                  : 'bg-white hover:shadow-md'
              }`}
            >
              <p className={`text-sm font-medium ${filterStatus === status ? 'text-blue-100' : 'text-gray-600'}`}>
                {status}
              </p>
              <p className="text-2xl font-bold mt-1">{count}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Job Cards Grid */}
      {filteredJobs.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No job applications found</h3>
          <p className="text-gray-500">Start by adding your first job application!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onEdit={handleEditJob}
              onDelete={handleDeleteJob}
              onView={handleViewJob}
            />
          ))}
        </div>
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
              <h3 className="text-2xl font-bold text-gray-800">{viewJob.position}</h3>
              <p className="text-xl text-gray-600 mt-1">{viewJob.company}</p>
            </div>
            
            <div className="border-t pt-4 space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-500">Status</p>
                <p className="text-lg font-semibold text-gray-800">{viewJob.status}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500">Location</p>
                <p className="text-lg text-gray-800">{viewJob.location}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500">Salary Range</p>
                <p className="text-lg text-gray-800">{viewJob.salary}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500">Applied Date</p>
                <p className="text-lg text-gray-800">
                  {new Date(viewJob.appliedDate).toLocaleDateString('id-ID', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500">Description</p>
                <p className="text-gray-700 leading-relaxed mt-1">{viewJob.description}</p>
              </div>
            </div>

            <div className="border-t pt-4 flex gap-3">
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

export default HomePage;
