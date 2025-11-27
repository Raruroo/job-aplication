import React, { useState, useEffect } from 'react';
import Input from './Input';
import Select from './Select';
import TextArea from './TextArea';
import Button from './Button';

const JobForm = ({ job, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    location: '',
    status: 'Applied',
    appliedDate: new Date().toISOString().split('T')[0],
    salary: '',
    description: ''
  });

  useEffect(() => {
    if (job) {
      setFormData(job);
    }
  }, [job]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const statusOptions = [
    { value: 'Applied', label: 'Applied' },
    { value: 'Interview', label: 'Interview' },
    { value: 'Accepted', label: 'Accepted' },
    { value: 'Rejected', label: 'Rejected' },
    { value: 'Pending', label: 'Pending' }
  ];

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
        {job ? 'Edit Job Application' : 'Add New Job Application'}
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
        label="Position"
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
        label="Status"
        name="status"
        value={formData.status}
        onChange={handleChange}
        options={statusOptions}
        required
      />

      <Input
        label="Applied Date"
        name="appliedDate"
        type="date"
        value={formData.appliedDate}
        onChange={handleChange}
        required
      />

      <Input
        label="Salary Range"
        name="salary"
        value={formData.salary}
        onChange={handleChange}
        placeholder="e.g., Rp 15.000.000"
        required
      />

      <TextArea
        label="Job Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Brief description of the job..."
        rows={4}
        required
      />

      <div className="flex gap-3">
        <Button type="submit" variant="primary" className="flex-1">
          {job ? 'Update Job' : 'Add Job'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default JobForm;
