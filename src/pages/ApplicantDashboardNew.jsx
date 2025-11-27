import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import JobPostingCard from '../components/JobPostingCard';
import SearchBar from '../components/SearchBar';
import Select from '../components/Select';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Loading from '../components/Loading';
import CVManager from '../components/CVManager';

const ApplicantDashboardNew = () => {
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  
  const [jobPostings, setJobPostings] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' or 'my-applications'
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [filterLocation, setFilterLocation] = useState('All');
  const [selectedJob, setSelectedJob] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [userCvs, setUserCvs] = useState([]);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyJob, setApplyJob] = useState(null);
  const [applySelectedIds, setApplySelectedIds] = useState([]);
  const [showEditAppModal, setShowEditAppModal] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [editSelectedIds, setEditSelectedIds] = useState([]);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [postingsRes, applicationsRes, userRes] = await Promise.all([
        fetch('http://localhost:3001/jobPostings?isActive=true'),
        fetch(`http://localhost:3001/applications?applicantId=${user.id}`),
        fetch(`http://localhost:3001/users/${user.id}`)
      ]);

      const postingsData = await postingsRes.json();
      const applicationsData = await applicationsRes.json();
      const userData = await userRes.json();

      // normalize cvs ids to strings
      const normalizedCvs = (userData.cvs || []).map(c => ({ ...c, id: String(c.id) }));

      setJobPostings(postingsData);
      setMyApplications(applicationsData);
      setUserCvs(normalizedCvs);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (job, viewOnly = false) => {
    // If viewOnly, just show details
    if (viewOnly) {
      setSelectedJob(job);
      setShowDetailModal(true);
      return;
    }
    // Open Apply modal to select or add CVs before submitting
    const alreadyApplied = myApplications.some(app => app.jobPostingId === job.id);
    if (alreadyApplied) {
      alert('You have already applied to this position');
      return;
    }

    setApplyJob(job);
    setApplySelectedIds([]);
    setShowApplyModal(true);
  };

  const handleConfirmApply = async () => {
    if (!applyJob) return;
    try {
      const selectedCvItems = userCvs.filter(c => applySelectedIds.includes(String(c.id)));

      const applicationData = {
        jobPostingId: applyJob.id,
        applicantId: user.id,
        applicantName: user.name,
        applicantEmail: user.email,
        applicantPhone: user.phone || '',
        status: 'Applied',
        appliedDate: new Date().toISOString(),
        notes: '',
        cvItems: selectedCvItems
      };

      const response = await fetch('http://localhost:3001/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicationData),
      });

      const newApplication = await response.json();
      setMyApplications([...myApplications, newApplication]);

      // Send notification to applicant (self)
      await addNotification({
        userId: user.id,
        title: 'Application Submitted',
        message: `Your application for ${applyJob.position} at ${applyJob.company} has been submitted successfully`,
        type: 'success'
      });

      // Send notification to HR
      const hrUsers = await fetch('http://localhost:3001/users?role=hr');
      const hrs = await hrUsers.json();
      for (const hr of hrs) {
        await addNotification({
          userId: hr.id,
          title: 'New Application Received',
          message: `${user.name} applied for ${applyJob.position}`,
          type: 'info'
        });
      }

      setShowApplyModal(false);
      setApplyJob(null);
      setApplySelectedIds([]);
      setActiveTab('my-applications');
      alert('Application submitted successfully!');
    } catch (error) {
      console.error('Error confirming apply:', error);
      alert('Failed to submit application');
    }
  };

  const handleWithdraw = async (applicationId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) {
      return;
    }

    try {
      await fetch(`http://localhost:3001/applications/${applicationId}`, {
        method: 'DELETE',
      });
      
      setMyApplications(myApplications.filter(app => app.id !== applicationId));
      alert('Application withdrawn successfully');
    } catch (error) {
      console.error('Error withdrawing application:', error);
      alert('Failed to withdraw application');
    }
  };

  const handleDeleteApplication = async (applicationId) => {
    if (!window.confirm('Delete this application permanently?')) return;
    try {
      await fetch(`http://localhost:3001/applications/${applicationId}`, { method: 'DELETE' });
      setMyApplications(myApplications.filter(a => a.id !== applicationId));
      alert('Application deleted');
    } catch (err) {
      console.error(err);
      alert('Failed to delete');
    }
  };

  // Check if user has applied to a job
  const hasApplied = (jobId) => {
    return myApplications.some(app => app.jobPostingId === jobId);
  };

  // Save user's CV pool to server when changed
  const handleUserCvsChange = async (updatedCvs, selectedIdsArg) => {
    const normalized = (updatedCvs || []).map(c => ({ ...c, id: String(c.id) }));
    // update local pool first
    setUserCvs(normalized);
    // only persist to server if the pool actually changed (avoid PATCH on selection changes)
    try {
      const currentJson = JSON.stringify(userCvs || []);
      const newJson = JSON.stringify(normalized);
      if (currentJson !== newJson) {
        await fetch(`http://localhost:3001/users/${user.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cvs: normalized })
        });
      }
    } catch (err) {
      console.error('Failed to save user cvs', err);
    }
    if (Array.isArray(selectedIdsArg)) {
      // If CVManager passed selectedIds as second arg
      const as = selectedIdsArg.map(String);
      setApplySelectedIds(as);
      setEditSelectedIds(as);
    }
  };

  const openEditApplication = (app) => {
    setEditingApplication(app);
    const ids = (app.cvItems || []).map(c => String(c.id));
    setEditSelectedIds(ids);
    setShowEditAppModal(true);
  };

  const handleSaveEditedApplication = async () => {
    if (!editingApplication) return;
    const selectedCvItems = userCvs.filter(c => editSelectedIds.includes(String(c.id)));
    try {
      const response = await fetch(`http://localhost:3001/applications/${editingApplication.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cvItems: selectedCvItems })
      });
      const updated = await response.json();
      setMyApplications(myApplications.map(a => a.id === updated.id ? updated : a));
      setShowEditAppModal(false);
      setEditingApplication(null);
      setEditSelectedIds([]);
      alert('Application updated');
    } catch (err) {
      console.error('Failed to save edited application', err);
      alert('Failed to update application');
    }
  };

  // Get unique locations
  const locations = ['All', ...new Set(jobPostings.map(j => j.location))];

  // Filter job postings
  const filteredPostings = jobPostings.filter(job => {
    const matchesSearch =
      job.position?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'All' || job.type === filterType;
    const matchesLocation = filterLocation === 'All' || job.location === filterLocation;
    
    return matchesSearch && matchesType && matchesLocation;
  });

  // Get enriched applications
  const enrichedApplications = myApplications.map(app => ({
    ...app,
    jobPosting: jobPostings.find(j => j.id === app.jobPostingId)
  }));

  // Application status counts
  const statusCounts = {
    total: myApplications.length,
    applied: myApplications.filter(a => a.status === 'Applied').length,
    interview: myApplications.filter(a => a.status === 'Interview').length,
    accepted: myApplications.filter(a => a.status === 'Accepted').length,
    rejected: myApplications.filter(a => a.status === 'Rejected').length
  };

  const typeOptions = [
    { value: 'All', label: 'All Types' },
    { value: 'Full Time', label: 'Full Time' },
    { value: 'Part Time', label: 'Part Time' },
    { value: 'Contract', label: 'Contract' },
    { value: 'Internship', label: 'Internship' }
  ];

  const locationOptions = locations.map(loc => ({ value: loc, label: loc }));

  const statusColors = {
    'Applied': 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
    'Interview': 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
    'Accepted': 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
    'Rejected': 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
  };

  if (loading) return <Loading />;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Job Portal</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Browse job openings and track your applications
        </p>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Applications</p>
          <p className="text-2xl font-bold text-gray-800 dark:text-white">{statusCounts.total}</p>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg shadow-md p-4">
          <p className="text-sm text-blue-600 dark:text-blue-400">Applied</p>
          <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">{statusCounts.applied}</p>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-lg shadow-md p-4">
          <p className="text-sm text-yellow-600 dark:text-yellow-400">Interview</p>
          <p className="text-2xl font-bold text-yellow-800 dark:text-yellow-200">{statusCounts.interview}</p>
        </div>
        <div className="bg-green-50 dark:bg-green-900/30 rounded-lg shadow-md p-4">
          <p className="text-sm text-green-600 dark:text-green-400">Accepted</p>
          <p className="text-2xl font-bold text-green-800 dark:text-green-200">{statusCounts.accepted}</p>
        </div>
        <div className="bg-red-50 dark:bg-red-900/30 rounded-lg shadow-md p-4">
          <p className="text-sm text-red-600 dark:text-red-400">Rejected</p>
          <p className="text-2xl font-bold text-red-800 dark:text-red-200">{statusCounts.rejected}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6 border-b dark:border-gray-700">
        <button
          onClick={() => setActiveTab('browse')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'browse'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Browse Jobs ({jobPostings.length})
        </button>
        <button
          onClick={() => setActiveTab('my-applications')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'my-applications'
              ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          My Applications ({myApplications.length})
        </button>
      </div>

      {/* Browse Jobs Tab */}
      {activeTab === 'browse' && (
        <>
          {/* Search and Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-1">
                <SearchBar
                  value={searchTerm}
                  onChange={setSearchTerm}
                  placeholder="Search jobs..."
                />
              </div>
              <Select
                name="type"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                options={typeOptions}
              />
              <Select
                name="location"
                value={filterLocation}
                onChange={(e) => setFilterLocation(e.target.value)}
                options={locationOptions}
              />
            </div>
          </div>

          {/* Job Listings */}
          {filteredPostings.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                No jobs found
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                Try adjusting your search or filters
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPostings.map(job => (
                <JobPostingCard
                  key={job.id}
                  job={job}
                  isHR={false}
                  hasApplied={hasApplied(job.id)}
                  onApply={handleApply}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* My Applications Tab */}
      {activeTab === 'my-applications' && (
        <>
          {myApplications.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg">
              <div className="text-6xl mb-4">📭</div>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                No applications yet
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Start applying to jobs you're interested in
              </p>
              <Button variant="primary" onClick={() => setActiveTab('browse')}>
                Browse Jobs
              </Button>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                        Position
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                        Company
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                        Applied Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {enrichedApplications.map((app) => (
                      <tr key={app.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4">
                          <div className="font-medium text-gray-900 dark:text-white">
                            {app.jobPosting?.position}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                          {app.jobPosting?.company}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {app.jobPosting?.location}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                          {new Date(app.appliedDate).toLocaleDateString('id-ID')}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[app.status]}`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {app.status === 'Applied' && (
                            <button
                              onClick={() => handleWithdraw(app.id)}
                              className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 text-sm"
                            >
                              Withdraw
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Job Detail Modal */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedJob(null);
        }}
        title="Job Details"
      >
        {selectedJob && (
          <div className="space-y-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white">
                {selectedJob.position}
              </h3>
              <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">
                {selectedJob.company}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t dark:border-gray-700 pt-4">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Location</p>
                <p className="text-gray-800 dark:text-white">{selectedJob.location}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Job Type</p>
                <p className="text-gray-800 dark:text-white">{selectedJob.type}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Salary</p>
                <p className="text-gray-800 dark:text-white">{selectedJob.salary}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Deadline</p>
                <p className="text-gray-800 dark:text-white">
                  {new Date(selectedJob.deadline).toLocaleDateString('id-ID')}
                </p>
              </div>
            </div>

            <div className="border-t dark:border-gray-700 pt-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Description</p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {selectedJob.description}
              </p>
            </div>

            <div className="border-t dark:border-gray-700 pt-4">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Requirements</p>
              <div className="flex flex-wrap gap-2">
                {selectedJob.requirements.split(',').map((req, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm"
                  >
                    {req.trim()}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t dark:border-gray-700 pt-4 flex gap-3">
              {!hasApplied(selectedJob.id) ? (
                <Button
                  variant="primary"
                  onClick={() => {
                    setShowDetailModal(false);
                    handleApply(selectedJob);
                  }}
                  className="flex-1"
                >
                  Apply Now
                </Button>
              ) : (
                <Button variant="secondary" disabled className="flex-1">
                  ✓ Already Applied
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => setShowDetailModal(false)}
                className="flex-1"
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
      {/* Apply - CV selector modal */}
      <Modal
        isOpen={showApplyModal}
        onClose={() => {
          setShowApplyModal(false);
          setApplyJob(null);
          setApplySelectedIds([]);
        }}
        title={applyJob ? `Apply: ${applyJob.position}` : 'Apply'}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">Choose which CV(s) to attach to this application. You can also add new links or upload images.</p>
          <CVManager
            initialCvs={userCvs}
            onChange={(updatedCvs, selectedIds) => handleUserCvsChange(updatedCvs, selectedIds)}
            selectedIds={applySelectedIds}
          />
          <div className="flex gap-3 pt-4">
            <Button variant="primary" onClick={handleConfirmApply} className="flex-1">Submit Application</Button>
            <Button variant="outline" onClick={() => { setShowApplyModal(false); setApplyJob(null); }} className="flex-1">Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Application CVs Modal */}
      <Modal
        isOpen={showEditAppModal}
        onClose={() => {
          setShowEditAppModal(false);
          setEditingApplication(null);
          setEditSelectedIds([]);
        }}
        title={editingApplication ? `Edit Application: ${editingApplication.jobPosting?.position || ''}` : 'Edit Application'}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">Update the CV(s) you attached to this application. This is allowed unless the application has been rejected.</p>
          <CVManager
            initialCvs={userCvs}
            onChange={(updatedCvs, selectedIds) => handleUserCvsChange(updatedCvs, selectedIds)}
            selectedIds={editSelectedIds}
          />
          <div className="flex gap-3 pt-4">
            <Button variant="primary" onClick={handleSaveEditedApplication} className="flex-1">Save Changes</Button>
            <Button variant="outline" onClick={() => { setShowEditAppModal(false); setEditingApplication(null); }} className="flex-1">Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ApplicantDashboardNew;
