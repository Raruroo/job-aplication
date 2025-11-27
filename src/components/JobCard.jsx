import React from 'react';
import Button from './Button';

const JobCard = ({ job, onEdit, onDelete, onView }) => {
  const statusColors = {
    'Applied': 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
    'Interview': 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
    'Accepted': 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
    'Rejected': 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200',
    'Pending': 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">{job.position}</h3>
          <p className="text-gray-600 dark:text-gray-400 font-medium">{job.company}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[job.status] || statusColors['Pending']}`}>
          {job.status}
        </span>
      </div>
      
      <div className="space-y-2 mb-4">
        <p className="text-gray-600 dark:text-gray-400">
          <span className="font-medium">📍 Location:</span> {job.location}
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          <span className="font-medium">💰 Salary:</span> {job.salary}
        </p>
        <p className="text-gray-600 dark:text-gray-400">
          <span className="font-medium">📅 Applied:</span> {new Date(job.appliedDate).toLocaleDateString('id-ID')}
        </p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Button variant="outline" onClick={() => onView(job)} className="flex-1">
          View Details
        </Button>
        <Button variant="secondary" onClick={() => onEdit(job)} className="flex-1">
          Edit
        </Button>
        <Button variant="danger" onClick={() => onDelete(job.id)}>
          Delete
        </Button>
      </div>
    </div>
  );
};

export default JobCard;
