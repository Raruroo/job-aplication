import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import StatCard from '../components/StatCard';
import JobPostingCard from '../components/JobPostingCard';
import JobPostingForm from '../components/JobPostingForm';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Loading from '../components/Loading';

const HRDashboardNew = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  
  const [jobPostings, setJobPostings] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('postings'); // 'postings' or 'applications'
  
  // Job Posting states
  const [isPostingModalOpen, setIsPostingModalOpen] = useState(false);
  const [selectedPosting, setSelectedPosting] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  
  // Application states
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [postingsRes, applicationsRes] = await Promise.all([
        fetch('http://localhost:3001/jobPostings'),
        fetch('http://localhost:3001/applications')
      ]);
      
      const postingsData = await postingsRes.json();
      const applicationsData = await applicationsRes.json();
      
      setJobPostings(postingsData);
      setApplications(applicationsData);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Job Posting Functions
  const handleAddPosting = async (postingData) => {
    try {
      const response = await fetch('http://localhost:3001/jobPostings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postingData),
      });
      const newPosting = await response.json();
      setJobPostings([newPosting, ...jobPostings]);
      setIsPostingModalOpen(false);
      alert('Job posted successfully!');
    } catch (error) {
      console.error('Error adding posting:', error);
      alert('Failed to post job');
    }
  };

  const handleUpdatePosting = async (postingData) => {
    try {
      const response = await fetch(`http://localhost:3001/jobPostings/${postingData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postingData),
      });
      const updatedPosting = await response.json();
      setJobPostings(jobPostings.map(p => p.id === updatedPosting.id ? updatedPosting : p));
      setIsPostingModalOpen(false);
      setSelectedPosting(null);
      alert('Job updated successfully!');
    } catch (error) {
      console.error('Error updating posting:', error);
      alert('Failed to update job');
    }
  };

  const handleDeletePosting = async (postingId) => {
    if (!window.confirm('Are you sure you want to delete this job posting?')) return;
    
    try {
      await fetch(`http://localhost:3001/jobPostings/${postingId}`, { method: 'DELETE' });
      setJobPostings(jobPostings.filter(p => p.id !== postingId));
      alert('Job posting deleted successfully!');
    } catch (error) {
      console.error('Error deleting posting:', error);
      alert('Failed to delete job posting');
    }
  };

  // Application Functions
  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const application = applications.find(a => a.id === applicationId);
      const response = await fetch(`http://localhost:3001/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      
      const updatedApp = await response.json();
      setApplications(applications.map(a => a.id === applicationId ? updatedApp : a));

      // Send notification to applicant
      const jobPosting = jobPostings.find(j => j.id === application.jobPostingId);
      await addNotification({
        userId: application.applicantId,
        title: 'Application Status Updated',
        message: `Your application for ${jobPosting?.position} has been updated to: ${newStatus}`,
        type: newStatus === 'Accepted' ? 'success' : newStatus === 'Rejected' ? 'error' : 'info'
      });

      alert('Status updated successfully!');
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const handleDeleteApplication = async (applicationId) => {
    if (!window.confirm('Are you sure you want to delete this application?')) return;
    
    try {
      await fetch(`http://localhost:3001/applications/${applicationId}`, { method: 'DELETE' });
      setApplications(applications.filter(a => a.id !== applicationId));
      alert('Application deleted successfully!');
    } catch (error) {
      console.error('Error deleting application:', error);
      alert('Failed to delete application');
    }
  };

  // Statistics
  const stats = {
    totalPostings: jobPostings.length,
    activePostings: jobPostings.filter(p => p.isActive).length,
    totalApplications: applications.length,
    applied: applications.filter(a => a.status === 'Applied').length,
    interview: applications.filter(a => a.status === 'Interview').length,
    accepted: applications.filter(a => a.status === 'Accepted').length,
    rejected: applications.filter(a => a.status === 'Rejected').length
  };

  // Filter job postings
  const filteredPostings = jobPostings.filter(job => {
    const matchesSearch =
      job.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'All' || job.type === filterType;
    
    return matchesSearch && matchesType;
  });

  // Filter applications
  const filteredApplications = applications.filter(app => {
    return filterStatus === 'All' || app.status === filterStatus;
  });

  // Get enriched applications with job details
  const enrichedApplications = filteredApplications.map(app => ({
    ...app,
    jobPosting: jobPostings.find(j => j.id === app.jobPostingId)
  }));

  const typeOptions = [
    { value: 'All', label: 'All Types' },
    { value: 'Full Time', label: 'Full Time' },
    { value: 'Part Time', label: 'Part Time' },
    { value: 'Contract', label: 'Contract' },
    { value: 'Internship', label: 'Internship' }
  ];

  const statusOptions = [
    { value: 'All', label: 'All Status' },
    { value: 'Applied', label: 'Applied' },
    { value: 'Interview', label: 'Interview' },
    { value: 'Accepted', label: 'Accepted' },
    { value: 'Rejected', label: 'Rejected' }
  ];

  if (loading) return <Loading />;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white">HR Dashboard</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage job postings and track applications
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">
        <StatCard title="Job Postings" value={stats.totalPostings} icon="📋" color="blue" />
        <StatCard title="Active Jobs" value={stats.activePostings} icon="✅" color="green" />
        <StatCard title="Applications" value={stats.totalApplications} icon="👥" color="purple" />
        <StatCard title="Applied" value={stats.applied} icon="📝" color="blue" />
        <StatCard title="Interview" value={stats.interview} icon="💼" color="yellow" />
        <StatCard title="Accepted" value={stats.accepted} icon="🎉" color="green" />
        <StatCard title="Rejected" value={stats.rejected} icon="❌" color="red" />
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6 border-b dark:border-gray-700">
        <button
          onClick={() => setActiveTab('postings')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'postings'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Job Postings ({stats.totalPostings})
        </button>
        <button
          onClick={() => setActiveTab('applications')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'applications'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Applications ({stats.totalApplications})
        </button>
      </div>

      {/* Job Postings Tab */}
      {activeTab === 'postings' && (
        <>
          {/* Search and Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1">
                <SearchBar
                  value={searchTerm}
                  onChange={setSearchTerm}
                  placeholder="Search job postings..."
                />
              </div>
              <div className="w-full md:w-48">
                <Select
                  name="type"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  options={typeOptions}
                />
              </div>
              <Button
                variant="primary"
                onClick={() => {
                  setSelectedPosting(null);
                  setIsPostingModalOpen(true);
                }}
              >
                + Post New Job
              </Button>
            </div>
          </div>

          {/* Job Postings Grid */}
          {filteredPostings.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                No job postings found
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Start by posting your first job opening
              </p>
              <Button variant="primary" onClick={() => setIsPostingModalOpen(true)}>
                + Post New Job
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPostings.map(job => (
                <JobPostingCard
                  key={job.id}
                  job={job}
                  isHR={true}
                  onEdit={(job) => {
                    setSelectedPosting(job);
                    setIsPostingModalOpen(true);
                  }}
                  onDelete={handleDeletePosting}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <>
          {/* Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <Select
                  label="Filter by Status"
                  name="status"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  options={statusOptions}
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Applicant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Position
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Applied Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      CV
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {enrichedApplications.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                        No applications found
                      </td>
                    </tr>
                  ) : (
                    enrichedApplications.map((app) => (
                      <tr key={app.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-900 dark:text-white">
                              {app.applicantName}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {app.applicantEmail}
                            </div>
                          </div>
                        </td>
                        
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {app.jobPosting?.position}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {app.jobPosting?.company}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {new Date(app.appliedDate).toLocaleDateString('id-ID')}
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={app.status}
                            onChange={(e) => handleStatusChange(app.id, e.target.value)}
                            className="text-sm px-3 py-1 rounded-full border-0 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="Applied">Applied</option>
                            <option value="Interview">Interview</option>
                            <option value="Accepted">Accepted</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            {(app.cvItems || []).length === 0 && (
                              <span className="text-xs text-gray-400">No CV</span>
                            )}
                            {(app.cvItems || []).map((cv) => (
                              <div key={cv.id} className="flex items-center gap-2">
                                {cv.type === 'image' ? (
                                  <button onClick={() => { setPreviewItem(cv); setPreviewOpen(true); }} className="inline-block">
                                    <img src={cv.value} alt={cv.label} className="w-16 h-20 object-cover rounded-md border" />
                                  </button>
                                ) : (
                                  <a href={cv.value} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline">{cv.label || 'Link'}</a>
                                )}
                                {/* download/open */}
                                <div className="text-xs text-gray-500">
                                  {cv.type === 'image' ? (
                                    <a href={cv.value} download className="text-blue-600 hover:underline ml-1">Download</a>
                                  ) : (
                                    <a href={cv.value} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline ml-1">Open</a>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleDeleteApplication(app.id)}
                            className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 text-sm"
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
        </>
      )}

      {/* Job Posting Modal */}
      {/* CV Preview Modal */}
      <Modal
        isOpen={previewOpen}
        onClose={() => { setPreviewOpen(false); setPreviewItem(null); }}
        title={previewItem ? previewItem.label || 'CV Preview' : 'CV Preview'}
      >
        {previewItem && (
          <div className="space-y-4">
            {previewItem.type === 'image' ? (
              <img src={previewItem.value} alt={previewItem.label} className="w-full max-h-[70vh] object-contain" />
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">{previewItem.label}</p>
                <a href={previewItem.value} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">Open Link</a>
              </div>
            )}
            <div className="pt-4">
              <a href={previewItem.value} download className="text-sm text-blue-600 hover:underline">Download</a>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        isOpen={isPostingModalOpen}
        onClose={() => {
          setIsPostingModalOpen(false);
          setSelectedPosting(null);
        }}
        title={selectedPosting ? 'Edit Job Posting' : 'Post New Job'}
      >
        <JobPostingForm
          job={selectedPosting}
          hrId={user.id}
          company={user.company}
          onSubmit={selectedPosting ? handleUpdatePosting : handleAddPosting}
          onCancel={() => {
            setIsPostingModalOpen(false);
            setSelectedPosting(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default HRDashboardNew;
