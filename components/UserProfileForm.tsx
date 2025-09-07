import React from 'react';
import { UserProfile } from '../types';
import { STATES, INSURANCE_TYPES } from '../constants';
import { LoadingSpinnerIcon } from './icons/LoadingSpinnerIcon';

interface UserProfileFormProps {
  profile: UserProfile;
  onProfileChange: (profile: UserProfile) => void;
  onSubmit: (profile: UserProfile) => void;
  isLoading: boolean;
  hideSubmit?: boolean;
}

const UserProfileForm: React.FC<UserProfileFormProps> = ({
  profile,
  onProfileChange,
  onSubmit,
  isLoading,
  hideSubmit = false
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    onProfileChange({ ...profile, [e.target.name]: e.target.value });
  };
  
  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onProfileChange({ ...profile, [e.target.name]: Number(e.target.value) });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(profile);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
       <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Name
        </label>
        <input
          type="text"
          name="name"
          id="name"
          value={profile.name}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          required
        />
      </div>
      <div>
        <label htmlFor="age" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Age
        </label>
        <input
          type="number"
          name="age"
          id="age"
          value={profile.age}
          onChange={handleNumberChange}
          className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          min="18"
          max="100"
          required
        />
      </div>
      <div>
        <label htmlFor="state" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          State
        </label>
        <select
          name="state"
          id="state"
          value={profile.state}
          onChange={handleChange}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-gray-200 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
        >
          {STATES.map(state => (
            <option key={state} value={state}>{state}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="insuranceType" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Insurance Type
        </label>
        <select
          name="insuranceType"
          id="insuranceType"
          value={profile.insuranceType}
          onChange={handleChange}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-gray-200 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
        >
          {INSURANCE_TYPES.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="annualIncome" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Annual Income (AUD)
        </label>
        <input
          type="number"
          name="annualIncome"
          id="annualIncome"
          value={profile.annualIncome}
          onChange={handleNumberChange}
          className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          min="0"
          step="1000"
          required
        />
      </div>
      {!hideSubmit && (
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <LoadingSpinnerIcon className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
              Getting Recommendation...
            </>
          ) : (
            'Get Recommendation'
          )}
        </button>
      )}
    </form>
  );
};

export default UserProfileForm;