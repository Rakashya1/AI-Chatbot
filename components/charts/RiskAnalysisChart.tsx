import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Policy } from '../../types';

interface RiskAnalysisChartProps {
  data: Policy[];
  userRisk: number;
}

const RiskAnalysisChart: React.FC<RiskAnalysisChartProps> = ({ data, userRisk }) => {
  const riskBins = [0.2, 0.4, 0.6, 0.8, 1.0];
  const binnedData = riskBins.map(bin => {
    const count = data.filter(p => p.riskScore <= bin && p.riskScore > bin - 0.2).length;
    return { name: `< ${bin.toFixed(1)}`, count };
  });

  const userBinIndex = riskBins.findIndex(bin => userRisk <= bin);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-700 p-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm">
          <p className="label font-semibold text-gray-800 dark:text-gray-200">{`Risk Score: ${label}`}</p>
          <p className="intro text-sm text-gray-700 dark:text-gray-300">{`Policies: ${payload[0].value}`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={binnedData} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.3)" />
        <XAxis dataKey="name" name="Risk Score" tick={{ fill: 'rgb(107 114 128)' }}/>
        <YAxis tick={{ fill: 'rgb(107 114 128)' }}/>
        <Tooltip cursor={{fill: 'rgba(206, 206, 206, 0.2)'}} content={<CustomTooltip />}/>
        <Legend />
        <Bar dataKey="count" name="Number of Policies">
          {binnedData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={index === userBinIndex ? '#ff7300' : '#82ca9d'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

export default RiskAnalysisChart;