import React from 'react';
import HuaweiSwitchChecklist from '../components/Migracao/HuaweiSwitchChecklist';

export default function Workflow() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Migração</h1>
        <p className="text-gray-600 mt-1">Checklist fiel ao processo de migração Huawei com 7 fases.</p>
      </div>
      <HuaweiSwitchChecklist />
    </div>
  );
}
