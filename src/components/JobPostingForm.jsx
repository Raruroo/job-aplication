import React, { useState, useEffect } from 'react';
import Input from './Input';
import Select from './Select';
import TextArea from './TextArea';
import Button from './Button';

const JobPostingForm = ({ job, onSubmit, onCancel, hrId, company }) => {
  const [formData, setFormData] = useState({
    company: company || '',
    position: '',
    location: '',
    salary: '',
    type: 'Full Time',
    description: '',
    requirements: '',
    deadline: '',
    isActive: true
  });

  useEffect(() => {
    if (job) {
      setFormData({
        ...job,
        deadline: job.deadline ? job.deadline.split('T')[0] : ''
      });
    }
  }, [job]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      hrId: hrId,
      postedDate: job?.postedDate || new Date().toISOString()
    });
  };

  const typeOptions = [
    { value: 'Full Time', label: 'Full Time' },
    { value: 'Part Time', label: 'Part Time' },
    { value: 'Contract', label: 'Contract' },
    { value: 'Internship', label: 'Internship' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
        {job ? 'Edit Job Posting' : 'Post New Job Opening'}
      </h2>

      <Input
        label="Company Name"
        name="company"
        value={formData.company}
        onChange={handleChange}
        placeholder="e.g., Tech Corp"
        required
      />

      <Input
        label="Position/Job Title"
        name="position"
        value={formData.position}
        onChange={handleChange}
        placeholder="e.g., Frontend Developer"
        required
      />

      <Input
        label="Location"
        name="location"
        value={formData.location}
        onChange={handleChange}
        placeholder="e.g., Jakarta or Remote"
        required
      />

      <Select
        label="Job Type"
        name="type"
        value={formData.type}
        onChange={handleChange}
        options={typeOptions}
        required
      />

      <Input
        label="Salary Range"
        name="salary"
        value={formData.salary}
        onChange={handleChange}
        placeholder="e.g., Rp 15.000.000 - Rp 20.000.000"
        required
      />

      <Input
        label="Application Deadline"
        name="deadline"
        type="date"
        value={formData.deadline}
        onChange={handleChange}
        required
      />

      <TextArea
        label="Job Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Describe the job role, responsibilities, and what you're looking for..."
        rows={4}
        required
      />

      <TextArea
        label="Requirements/Skills"
        name="requirements"
        value={formData.requirements}
        onChange={handleChange}
        placeholder="e.g., React, JavaScript, Tailwind CSS (separate with commas)"
        rows={3}
        required
      />

      <div className="flex items-center">
        <input
          type="checkbox"
          id="isActive"
          name="isActive"
          checked={formData.isActive}
          onChange={handleChange}
          className="w-4 h-4 text-blue-600 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded focus:ring-blue-500"
        />
        <label
          htmlFor="isActive"
          className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Active (accepting applications)
        </label>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" variant="primary" className="flex-1">
          {job ? 'Update Job Posting' : 'Post Job'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default JobPostingForm;
