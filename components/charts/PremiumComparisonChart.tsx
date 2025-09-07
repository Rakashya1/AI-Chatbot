import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ZAxis } from 'recharts';
import { Policy } from '../../types';

interface PremiumComparisonChartProps {
  data: Policy[];
  userAge: number;
  userPremium: number;
  onDataClick: (policy: Policy) => void;
}

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        if (data.isUser) {
             return (
                <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-sm">
                    <p className="font-semibold" style={{color: '#ff7300'}}>Your Profile</p>
                    <p className="text-sm text-gray-700">{`Age: ${data.age}`}</p>
                    <p className="text-sm text-gray-700">{`Est. Premium: $${data.premium.toFixed(2)}`}</p>
                </div>
            );
        }
        return (
            <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-sm">
                <p className="font-semibold" style={{color: '#8884d8'}}>Market Example</p>
                <p className="text-sm text-gray-700">{`Age: ${data.age}`}</p>
                <p className="text-sm text-gray-700">{`Premium: $${data.premium.toFixed(2)}`}</p>
                <p className="text-xs text-gray-500">Click for more details</p>
            </div>
        );
    }
    return null;
};


const PremiumComparisonChart: React.FC<PremiumComparisonChartProps> = ({ data, userAge, userPremium, onDataClick }) => {
  const chartData = data.map(p => ({
    age: p.age,
    premium: p.annualPremium,
    type: p.insuranceType,
    fullData: p
  }));

  const userData = [{ age: userAge, premium: userPremium, type: 'Your Profile', isUser: true }];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.3)" />
        <XAxis type="number" dataKey="age" name="Age" unit="yrs" domain={['dataMin - 5', 'dataMax + 5']} tick={{ fill: 'rgb(107 114 128)' }} />
        <YAxis type="number" dataKey="premium" name="Premium" unit=" AUD" domain={['auto', 'auto']} tickFormatter={(value) => `$${value}`} tick={{ fill: 'rgb(107 114 128)' }} />
        <ZAxis dataKey="type" name="type" />
        <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
        <Legend />
        <Scatter 
            name="Market Data" 
            data={chartData} 
            fill="#8884d8" 
            shape="circle" 
            onClick={(props) => onDataClick(props.fullData)}
            style={{cursor: 'pointer'}}
        />
        <Scatter name="Your Profile" data={userData} fill="#ff7300" shape="star" />
      </ScatterChart>
    </ResponsiveContainer>
  );
};

export default PremiumComparisonChart;