import React from "react";
import Header from "@/components/Layouts/Header";
import Sps4Form from "@/components/Form/Sps4Form";

export default function NewSps4Page() {
  return (
    <div className="flex-1 pb-12">
      <Header
        title="Form Implementasi SPS4"
        description="Input laporan baru pelaksanaan SPS4 dan pemakaian material unit"
      />
      <div className="p-8 max-w-3xl mx-auto">
        <Sps4Form />
      </div>
    </div>
  );
}
