import React from 'react';
import Header from '@/components/Layouts/Header';
import MaterialUsageForm from '@/components/Form/MaterialUsageForm';

export default function NewMaterialUsagePage() {
  return (
    <div className="flex-1 pb-12">
      <Header
        title="Form Pemakaian Material"
        description="Input pemakaian material realtime di lokasi pekerjaan"
      />
      <div className="p-8">
        <MaterialUsageForm />
      </div>
    </div>
  );
}
