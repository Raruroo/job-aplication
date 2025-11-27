import React from 'react';
import Button from './Button';

const JobPostingCard = ({ job, onApply, onEdit, onDelete, isHR = false, hasApplied = false }) => {
  const typeColors = {
    'Full Time': 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
    'Part Time': 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
    'Contract': 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200',
    'Internship': 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">
            {job.position}
          </h3>
          <p className="text-lg text-gray-600 dark:text-gray-400 font-medium">
            {job.company}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${typeColors[job.type] || typeColors['Full Time']}`}>
          {job.type}
        </span>
      </div>

      {/* Details */}
      <div className="space-y-2 mb-4">
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          <span className="font-medium">📍 Location:</span> {job.location}
        </p>
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          <span className="font-medium">💰 Salary:</span> {job.salary}
        </p>
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          <span className="font-medium">📅 Deadline:</span> {formatDate(job.deadline)}
        </p>
      </div>

      {/* Description */}
      <p className="text-gray-700 dark:text-gray-300 text-sm mb-4 line-clamp-2">
        {job.description}
      </p>

      {/* Requirements */}
      {job.requirements && (
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
            Required Skills:
          </p>
          <div className="flex flex-wrap gap-2">
            {job.requirements.split(',').map((req, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs"
              >
                {req.trim()}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 flex-wrap border-t dark:border-gray-700 pt-4">
        {isHR ? (
          <>
            <Button variant="secondary" onClick={() => onEdit(job)} className="flex-1">
              Edit
            </Button>
            <Button
              variant="danger"
              onClick={() => onDelete(job.id)}
              className="flex-1"
            >
              Delete
            </Button>
            <Button
              variant={job.isActive ? 'success' : 'outline'}
              className="flex-1"
              disabled
            >
              {job.isActive ? 'Active' : 'Closed'}
            </Button>
          </>
        ) : (
          <>
            <Button
              variant={hasApplied ? 'secondary' : 'primary'}
              onClick={() => onApply(job)}
              disabled={hasApplied}
              className="flex-1"
            >
              {hasApplied ? '✓ Applied' : 'Apply Now'}
            </Button>
            <Button variant="outline" onClick={() => onApply(job, true)} className="flex-1">
              View Details
            </Button>
          </>
        )}
      </div>

      {/* Posted Date */}
      <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 text-center">
        Posted on {formatDate(job.postedDate)}
      </p>
    </div>
  );
};

export default JobPostingCard;
